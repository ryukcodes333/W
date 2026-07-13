import { GoogleGenerativeAI } from "@google/generative-ai";
import { logger } from "./logger";

const NODE_TYPES = [
  "trigger.webhook",
  "trigger.schedule",
  "action.http_request",
  "action.discord_webhook",
  "action.whatsapp_message",
  "logic.condition",
  "logic.delay",
] as const;

const SYSTEM_PROMPT = `You are a workflow automation AI for FlowAI. Given a plain English description of an automation workflow, generate a valid JSON workflow definition.

The workflow JSON must follow this exact schema:
{
  "name": "string (descriptive name for the workflow)",
  "description": "string (brief description)",
  "nodes": [
    {
      "id": "string (unique, e.g. 'node-1', 'node-2')",
      "type": "one of: trigger.webhook | trigger.schedule | action.http_request | action.discord_webhook | action.whatsapp_message | logic.condition | logic.delay",
      "label": "string (human-readable label)",
      "position": { "x": number, "y": number },
      "config": "string (JSON-encoded config object)"
    }
  ],
  "edges": [
    {
      "id": "string (unique, e.g. 'edge-1')",
      "source": "string (source node id)",
      "target": "string (target node id)",
      "sourceHandle": null,
      "targetHandle": null,
      "label": null
    }
  ]
}

Config schemas per node type (these are JSON objects encoded as strings):
- trigger.webhook: { "path": "/webhook/my-path", "method": "POST" }
- trigger.schedule: { "cron": "0 9 * * 1-5", "timezone": "UTC" }
- action.http_request: { "url": "https://api.example.com/endpoint", "method": "POST", "headers": "{}", "body": "{}" }
- action.discord_webhook: { "webhookUrl": "https://discord.com/api/webhooks/...", "message": "Message text" }
- action.whatsapp_message: { "to": "+1234567890", "message": "Message text" }
- logic.condition: { "field": "status", "operator": "eq", "value": "200" }
- logic.delay: { "duration": 5, "unit": "seconds" }

Layout rules:
- Start trigger nodes at x:100, y:200
- Space subsequent nodes 250px apart horizontally
- Each node must have a unique id like "node-1", "node-2", etc.
- Each edge must have a unique id like "edge-1", "edge-2", etc.
- Connect nodes logically based on the workflow description

Rules:
- Always start with a trigger node (trigger.webhook or trigger.schedule)
- Generate realistic and complete config values based on the description
- Return ONLY valid JSON, no markdown, no explanation, no code fences
- The response must be parseable by JSON.parse() directly`;

export async function generateWorkflowFromPrompt(prompt: string): Promise<{
  name: string;
  description: string;
  nodes: Array<{
    id: string;
    type: string;
    label: string;
    position: { x: number; y: number };
    config: string;
  }>;
  edges: Array<{
    id: string;
    source: string;
    target: string;
    sourceHandle: string | null;
    targetHandle: string | null;
    label: string | null;
  }>;
}> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    logger.warn("GEMINI_API_KEY not set, returning stub workflow");
    return generateStubWorkflow(prompt);
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: "gemini-2.0-flash",
    systemInstruction: SYSTEM_PROMPT,
  });

  const fullPrompt = `Generate a workflow automation for: ${prompt}`;

  logger.info({ prompt }, "Calling Gemini API for workflow generation");

  const result = await model.generateContent(fullPrompt);
  const text = result.response.text();

  logger.info({ responseLength: text.length }, "Received Gemini response");

  // Strip markdown code fences if present
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\n?/, "")
    .replace(/\n?```$/, "")
    .trim();

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch (err) {
    logger.error({ text: cleaned.slice(0, 500) }, "Failed to parse Gemini JSON response");
    throw new Error(`AI returned invalid JSON: ${String(err)}`);
  }

  // Validate and sanitize the parsed result
  const workflow = parsed as Record<string, unknown>;

  if (!workflow.name || !Array.isArray(workflow.nodes)) {
    throw new Error("AI response missing required fields: name or nodes");
  }

  // Ensure configs are JSON strings
  const nodes = (workflow.nodes as unknown[]).map((node: unknown) => {
    const n = node as Record<string, unknown>;
    let configStr = n.config;
    if (typeof configStr !== "string") {
      configStr = JSON.stringify(configStr || {});
    }
    return {
      id: String(n.id || `node-${Math.random().toString(36).slice(2, 7)}`),
      type: String(n.type || "action.http_request"),
      label: String(n.label || n.type || "Node"),
      position: {
        x: Number((n.position as Record<string, number>)?.x ?? 100),
        y: Number((n.position as Record<string, number>)?.y ?? 200),
      },
      config: String(configStr),
    };
  });

  const edges = (Array.isArray(workflow.edges) ? workflow.edges : []).map((edge: unknown, i: number) => {
    const e = edge as Record<string, unknown>;
    return {
      id: String(e.id || `edge-${i + 1}`),
      source: String(e.source || ""),
      target: String(e.target || ""),
      sourceHandle: e.sourceHandle != null ? String(e.sourceHandle) : null,
      targetHandle: e.targetHandle != null ? String(e.targetHandle) : null,
      label: e.label != null ? String(e.label) : null,
    };
  });

  return {
    name: String(workflow.name || "Generated Workflow"),
    description: String(workflow.description || prompt),
    nodes,
    edges,
  };
}

function generateStubWorkflow(prompt: string) {
  const lowerPrompt = prompt.toLowerCase();

  const nodes = [
    {
      id: "node-1",
      type: "trigger.webhook",
      label: "Webhook Trigger",
      position: { x: 100, y: 200 },
      config: JSON.stringify({ path: "/webhook/trigger", method: "POST" }),
    },
    {
      id: "node-2",
      type: "action.http_request",
      label: "Process Request",
      position: { x: 400, y: 200 },
      config: JSON.stringify({ url: "https://httpbin.org/post", method: "POST", headers: "{}", body: "{}" }),
    },
  ];

  if (lowerPrompt.includes("discord")) {
    nodes.push({
      id: "node-3",
      type: "action.discord_webhook",
      label: "Send Discord Message",
      position: { x: 700, y: 200 },
      config: JSON.stringify({ webhookUrl: "", message: `FlowAI: ${prompt}` }),
    });
  } else if (lowerPrompt.includes("whatsapp")) {
    nodes.push({
      id: "node-3",
      type: "action.whatsapp_message",
      label: "Send WhatsApp",
      position: { x: 700, y: 200 },
      config: JSON.stringify({ to: "+1234567890", message: `FlowAI: ${prompt}` }),
    });
  } else if (lowerPrompt.includes("schedule") || lowerPrompt.includes("daily") || lowerPrompt.includes("weekly")) {
    nodes[0] = {
      id: "node-1",
      type: "trigger.schedule",
      label: "Schedule Trigger",
      position: { x: 100, y: 200 },
      config: JSON.stringify({ cron: "0 9 * * 1-5", timezone: "UTC" }),
    };
  }

  const edges = [];
  for (let i = 0; i < nodes.length - 1; i++) {
    edges.push({
      id: `edge-${i + 1}`,
      source: nodes[i].id,
      target: nodes[i + 1].id,
      sourceHandle: null,
      targetHandle: null,
      label: null,
    });
  }

  return {
    name: `Workflow: ${prompt.slice(0, 50)}`,
    description: prompt,
    nodes,
    edges,
  };
}
