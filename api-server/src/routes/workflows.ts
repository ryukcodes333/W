import { Router, type IRouter } from "express";
import { db, workflowsTable, executionsTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import {
  CreateWorkflowBody,
  UpdateWorkflowBody,
  UpdateWorkflowParams,
  GetWorkflowParams,
  DeleteWorkflowParams,
  RunWorkflowParams,
  RunWorkflowBody,
  GenerateWorkflowParams,
  GenerateWorkflowBody,
  GenerateNewWorkflowBody,
  ListExecutionsParams,
} from "@workspace/api-zod";
import { requireAuth, optionalAuth } from "../middlewares/requireAuth";
import { executeWorkflow, type WorkflowNode, type WorkflowEdge } from "../lib/engine";
import { generateWorkflowFromPrompt } from "../lib/ai";

const router: IRouter = Router();

function parseWorkflowRow(row: typeof workflowsTable.$inferSelect) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    nodes: JSON.parse(row.nodesJson || "[]"),
    edges: JSON.parse(row.edgesJson || "[]"),
    isActive: row.isActive,
    userId: row.userId,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

// GET /workflows
router.get("/workflows", optionalAuth, async (req, res): Promise<void> => {
  let rows;
  if (req.userId) {
    rows = await db
      .select()
      .from(workflowsTable)
      .where(eq(workflowsTable.userId, req.userId))
      .orderBy(desc(workflowsTable.updatedAt));
  } else {
    rows = await db.select().from(workflowsTable).orderBy(desc(workflowsTable.updatedAt)).limit(50);
  }
  res.json(rows.map(parseWorkflowRow));
});

// POST /workflows
router.post("/workflows", optionalAuth, async (req, res): Promise<void> => {
  const parsed = CreateWorkflowBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { name, description, nodes, edges } = parsed.data;

  const [row] = await db
    .insert(workflowsTable)
    .values({
      name,
      description: description || null,
      nodesJson: JSON.stringify(nodes || []),
      edgesJson: JSON.stringify(edges || []),
      isActive: false,
      userId: req.userId || null,
    })
    .returning();

  req.log.info({ workflowId: row.id }, "Workflow created");
  res.status(201).json(parseWorkflowRow(row));
});

// POST /workflows/generate-new
router.post("/workflows/generate-new", optionalAuth, async (req, res): Promise<void> => {
  const parsed = GenerateNewWorkflowBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { prompt } = parsed.data;

  req.log.info({ prompt }, "Generating new workflow from prompt");

  let generated;
  try {
    generated = await generateWorkflowFromPrompt(prompt);
  } catch (err) {
    req.log.error({ err }, "Workflow generation failed");
    res.status(400).json({ error: `Generation failed: ${String(err)}` });
    return;
  }

  const [row] = await db
    .insert(workflowsTable)
    .values({
      name: generated.name,
      description: generated.description || null,
      nodesJson: JSON.stringify(generated.nodes),
      edgesJson: JSON.stringify(generated.edges),
      isActive: false,
      userId: req.userId || null,
    })
    .returning();

  req.log.info({ workflowId: row.id }, "Workflow generated and created");
  res.status(201).json(parseWorkflowRow(row));
});

// GET /workflows/:id
router.get("/workflows/:id", optionalAuth, async (req, res): Promise<void> => {
  const params = GetWorkflowParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db
    .select()
    .from(workflowsTable)
    .where(eq(workflowsTable.id, params.data.id))
    .limit(1);

  if (!row) {
    res.status(404).json({ error: "Workflow not found" });
    return;
  }

  res.json(parseWorkflowRow(row));
});

// PATCH /workflows/:id
router.patch("/workflows/:id", optionalAuth, async (req, res): Promise<void> => {
  const params = UpdateWorkflowParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateWorkflowBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updates: Partial<typeof workflowsTable.$inferInsert> = {};
  if (parsed.data.name != null) updates.name = parsed.data.name;
  if (parsed.data.description != null) updates.description = parsed.data.description;
  if (parsed.data.nodes != null) updates.nodesJson = JSON.stringify(parsed.data.nodes);
  if (parsed.data.edges != null) updates.edgesJson = JSON.stringify(parsed.data.edges);
  if (parsed.data.isActive != null) updates.isActive = parsed.data.isActive;

  const [row] = await db
    .update(workflowsTable)
    .set(updates)
    .where(eq(workflowsTable.id, params.data.id))
    .returning();

  if (!row) {
    res.status(404).json({ error: "Workflow not found" });
    return;
  }

  req.log.info({ workflowId: row.id }, "Workflow updated");
  res.json(parseWorkflowRow(row));
});

// DELETE /workflows/:id
router.delete("/workflows/:id", optionalAuth, async (req, res): Promise<void> => {
  const params = DeleteWorkflowParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db
    .delete(workflowsTable)
    .where(eq(workflowsTable.id, params.data.id))
    .returning();

  if (!row) {
    res.status(404).json({ error: "Workflow not found" });
    return;
  }

  req.log.info({ workflowId: params.data.id }, "Workflow deleted");
  res.sendStatus(204);
});

// POST /workflows/:id/run
router.post("/workflows/:id/run", optionalAuth, async (req, res): Promise<void> => {
  const params = RunWorkflowParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [workflowRow] = await db
    .select()
    .from(workflowsTable)
    .where(eq(workflowsTable.id, params.data.id))
    .limit(1);

  if (!workflowRow) {
    res.status(404).json({ error: "Workflow not found" });
    return;
  }

  const bodyParsed = RunWorkflowBody.safeParse(req.body || {});
  const payloadJson = bodyParsed.success ? bodyParsed.data.payloadJson : null;

  // Create execution record
  const startedAt = new Date();
  const [execution] = await db
    .insert(executionsTable)
    .values({
      workflowId: workflowRow.id,
      status: "running",
      logsJson: "[]",
      trigger: "manual",
      payloadJson: payloadJson || null,
    })
    .returning();

  const nodes: WorkflowNode[] = JSON.parse(workflowRow.nodesJson || "[]");
  const edges: WorkflowEdge[] = JSON.parse(workflowRow.edgesJson || "[]");

  let payload: unknown;
  try {
    payload = payloadJson ? JSON.parse(payloadJson) : undefined;
  } catch {
    payload = undefined;
  }

  req.log.info({ workflowId: workflowRow.id, executionId: execution.id }, "Running workflow");

  const { logs, status } = await executeWorkflow(nodes, edges, payload);
  const completedAt = new Date();

  // Update execution record
  await db
    .update(executionsTable)
    .set({
      status,
      logsJson: JSON.stringify(logs),
      completedAt,
    })
    .where(eq(executionsTable.id, execution.id));

  req.log.info({ workflowId: workflowRow.id, executionId: execution.id, status }, "Workflow execution complete");

  res.json({
    executionId: execution.id,
    status,
    logs,
    startedAt: startedAt.toISOString(),
    completedAt: completedAt.toISOString(),
  });
});

// POST /workflows/:id/generate
router.post("/workflows/:id/generate", optionalAuth, async (req, res): Promise<void> => {
  const params = GenerateWorkflowParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [workflowRow] = await db
    .select()
    .from(workflowsTable)
    .where(eq(workflowsTable.id, params.data.id))
    .limit(1);

  if (!workflowRow) {
    res.status(404).json({ error: "Workflow not found" });
    return;
  }

  const parsed = GenerateWorkflowBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { prompt } = parsed.data;
  req.log.info({ prompt, workflowId: workflowRow.id }, "Regenerating workflow from prompt");

  let generated;
  try {
    generated = await generateWorkflowFromPrompt(prompt);
  } catch (err) {
    req.log.error({ err }, "Workflow generation failed");
    res.status(400).json({ error: `Generation failed: ${String(err)}` });
    return;
  }

  const [updated] = await db
    .update(workflowsTable)
    .set({
      name: generated.name,
      description: generated.description || null,
      nodesJson: JSON.stringify(generated.nodes),
      edgesJson: JSON.stringify(generated.edges),
    })
    .where(eq(workflowsTable.id, workflowRow.id))
    .returning();

  req.log.info({ workflowId: updated.id }, "Workflow regenerated and updated");
  res.json(parseWorkflowRow(updated));
});

// GET /workflows/:id/executions
router.get("/workflows/:id/executions", optionalAuth, async (req, res): Promise<void> => {
  const params = ListExecutionsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const rows = await db
    .select()
    .from(executionsTable)
    .where(eq(executionsTable.workflowId, params.data.id))
    .orderBy(desc(executionsTable.createdAt))
    .limit(50);

  res.json(
    rows.map((row) => ({
      id: row.id,
      workflowId: row.workflowId,
      status: row.status,
      logs: JSON.parse(row.logsJson || "[]"),
      trigger: row.trigger,
      createdAt: row.createdAt.toISOString(),
      completedAt: row.completedAt?.toISOString() || null,
    })),
  );
});

export default router;
