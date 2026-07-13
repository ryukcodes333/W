import { logger } from "./logger";

export interface WorkflowNode {
  id: string;
  type: string;
  label?: string;
  position: { x: number; y: number };
  config: string; // JSON string
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string | null;
  targetHandle?: string | null;
  label?: string | null;
}

export interface NodeExecutionLog {
  nodeId: string;
  nodeType: string;
  status: "success" | "error" | "skipped";
  outputJson?: string | null;
  error?: string | null;
  durationMs?: number | null;
}

export interface ExecutionContext {
  nodeOutputs: Record<string, unknown>;
  logs: NodeExecutionLog[];
}

async function executeNode(
  node: WorkflowNode,
  ctx: ExecutionContext,
): Promise<{ output: unknown; error?: string }> {
  const config = (() => {
    try {
      return JSON.parse(node.config || "{}");
    } catch {
      return {};
    }
  })();

  const startTime = Date.now();

  try {
    switch (node.type) {
      case "trigger.webhook": {
        const output = {
          triggered: true,
          path: config.path || "/",
          method: config.method || "POST",
          timestamp: new Date().toISOString(),
        };
        return { output };
      }

      case "trigger.schedule": {
        const output = {
          triggered: true,
          cron: config.cron || "0 * * * *",
          timezone: config.timezone || "UTC",
          timestamp: new Date().toISOString(),
        };
        return { output };
      }

      case "action.http_request": {
        const url = config.url;
        if (!url) {
          return { output: null, error: "Missing URL in config" };
        }

        logger.info({ url, method: config.method || "GET" }, "Executing HTTP request node");

        // Real HTTP call
        const headers: Record<string, string> = {
          "Content-Type": "application/json",
          ...(config.headers
            ? typeof config.headers === "string"
              ? JSON.parse(config.headers)
              : config.headers
            : {}),
        };

        const fetchOptions: RequestInit = {
          method: config.method || "GET",
          headers,
        };

        if (config.body && config.method !== "GET") {
          fetchOptions.body =
            typeof config.body === "string" ? config.body : JSON.stringify(config.body);
        }

        const response = await fetch(url, fetchOptions);
        const responseText = await response.text();
        let responseBody: unknown;
        try {
          responseBody = JSON.parse(responseText);
        } catch {
          responseBody = responseText;
        }

        const output = {
          status: response.status,
          statusText: response.statusText,
          body: responseBody,
        };

        if (!response.ok) {
          return { output, error: `HTTP ${response.status}: ${response.statusText}` };
        }

        return { output };
      }

      case "action.discord_webhook": {
        const webhookUrl = config.webhookUrl;
        const message = config.message || "FlowAI workflow triggered";

        if (!webhookUrl) {
          // Stub: no webhook URL configured
          logger.info({ message }, "[STUB] Discord webhook message");
          return {
            output: {
              stub: true,
              message,
              sent: true,
              timestamp: new Date().toISOString(),
            },
          };
        }

        // Real Discord webhook call
        const response = await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: message }),
        });

        if (!response.ok) {
          const errorText = await response.text();
          return {
            output: { status: response.status },
            error: `Discord webhook failed: ${response.status} ${errorText}`,
          };
        }

        return {
          output: {
            sent: true,
            message,
            timestamp: new Date().toISOString(),
          },
        };
      }

      case "action.whatsapp_message": {
        const to = config.to;
        const message = config.message || "FlowAI workflow notification";

        // Stub: WhatsApp Business API requires real credentials
        logger.info({ to, message }, "[STUB] WhatsApp message");
        return {
          output: {
            stub: true,
            to,
            message,
            sent: true,
            timestamp: new Date().toISOString(),
          },
        };
      }

      case "logic.condition": {
        const field = config.field || "";
        const operator = config.operator || "eq";
        const value = config.value || "";

        // Get the value from previous node outputs
        const prevOutput = Object.values(ctx.nodeOutputs).at(-1) as Record<string, unknown> | undefined;
        const actualValue = prevOutput?.[field];

        let conditionMet = false;
        switch (operator) {
          case "eq":
            conditionMet = String(actualValue) === String(value);
            break;
          case "neq":
            conditionMet = String(actualValue) !== String(value);
            break;
          case "gt":
            conditionMet = Number(actualValue) > Number(value);
            break;
          case "lt":
            conditionMet = Number(actualValue) < Number(value);
            break;
          case "contains":
            conditionMet = String(actualValue).includes(String(value));
            break;
          default:
            conditionMet = false;
        }

        return {
          output: {
            conditionMet,
            field,
            operator,
            expectedValue: value,
            actualValue,
          },
        };
      }

      case "logic.delay": {
        const duration = Number(config.duration) || 1;
        const unit = config.unit || "seconds";

        const ms =
          unit === "minutes" ? duration * 60 * 1000 : unit === "hours" ? duration * 3600 * 1000 : duration * 1000;

        // Cap delay to 5 seconds max in execution to avoid timeouts
        const actualMs = Math.min(ms, 5000);
        await new Promise((resolve) => setTimeout(resolve, actualMs));

        return {
          output: {
            delayed: true,
            requestedDuration: duration,
            unit,
            actualMs,
            timestamp: new Date().toISOString(),
          },
        };
      }

      default:
        return { output: { skipped: true, reason: "Unknown node type" } };
    }
  } catch (err) {
    const error = err instanceof Error ? err.message : String(err);
    return { output: null, error };
  }
}

export async function executeWorkflow(
  nodes: WorkflowNode[],
  edges: WorkflowEdge[],
  triggerPayload?: unknown,
): Promise<{ logs: NodeExecutionLog[]; status: "success" | "error" | "partial" }> {
  const ctx: ExecutionContext = {
    nodeOutputs: {},
    logs: [],
  };

  if (triggerPayload) {
    ctx.nodeOutputs["__trigger__"] = triggerPayload;
  }

  // Build adjacency map: nodeId -> list of target nodeIds
  const adjacency = new Map<string, string[]>();
  for (const edge of edges) {
    if (!adjacency.has(edge.source)) {
      adjacency.set(edge.source, []);
    }
    adjacency.get(edge.source)!.push(edge.target);
  }

  // Find trigger nodes (nodes with no incoming edges)
  const hasIncoming = new Set(edges.map((e) => e.target));
  const triggerNodes = nodes.filter((n) => !hasIncoming.has(n.id));

  if (triggerNodes.length === 0 && nodes.length > 0) {
    // No trigger found, start with all nodes
    triggerNodes.push(...nodes);
  }

  // BFS traversal from trigger nodes
  const visited = new Set<string>();
  const queue: WorkflowNode[] = [...triggerNodes];
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  let hasError = false;

  while (queue.length > 0) {
    const node = queue.shift()!;
    if (visited.has(node.id)) continue;
    visited.add(node.id);

    const startTime = Date.now();
    const { output, error } = await executeNode(node, ctx);
    const durationMs = Date.now() - startTime;

    const status = error ? "error" : "success";

    ctx.nodeOutputs[node.id] = output;

    const log: NodeExecutionLog = {
      nodeId: node.id,
      nodeType: node.type,
      status,
      outputJson: output != null ? JSON.stringify(output) : null,
      error: error || null,
      durationMs,
    };

    ctx.logs.push(log);

    if (error) {
      hasError = true;
      logger.warn({ nodeId: node.id, error }, "Node execution failed");
      // Continue to next nodes even on error (partial execution)
    } else {
      logger.info({ nodeId: node.id, nodeType: node.type, durationMs }, "Node executed successfully");
    }

    // Enqueue next nodes
    const nextIds = adjacency.get(node.id) || [];
    for (const nextId of nextIds) {
      const nextNode = nodeMap.get(nextId);
      if (nextNode && !visited.has(nextId)) {
        queue.push(nextNode);
      }
    }
  }

  const executedCount = ctx.logs.length;
  const errorCount = ctx.logs.filter((l) => l.status === "error").length;

  const overallStatus =
    errorCount === 0 ? "success" : errorCount === executedCount ? "error" : "partial";

  return { logs: ctx.logs, status: overallStatus };
}
