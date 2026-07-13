import { Router, type IRouter } from "express";
import { db, workflowsTable, executionsTable } from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";
import { optionalAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.get("/stats", optionalAuth, async (req, res): Promise<void> => {
  let totalWorkflows = 0;
  let activeWorkflows = 0;

  if (req.userId) {
    const workflowRows = await db
      .select()
      .from(workflowsTable)
      .where(eq(workflowsTable.userId, req.userId));

    totalWorkflows = workflowRows.length;
    activeWorkflows = workflowRows.filter((w) => w.isActive).length;
  } else {
    const [countRow] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(workflowsTable);
    totalWorkflows = countRow?.count || 0;
    const [activeRow] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(workflowsTable)
      .where(eq(workflowsTable.isActive, true));
    activeWorkflows = activeRow?.count || 0;
  }

  const [totalRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(executionsTable);
  const totalExecutions = totalRow?.count || 0;

  const [successRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(executionsTable)
    .where(eq(executionsTable.status, "success"));
  const successCount = successRow?.count || 0;

  const successRate = totalExecutions > 0 ? Math.round((successCount / totalExecutions) * 100) : 0;

  const recentRows = await db
    .select()
    .from(executionsTable)
    .orderBy(desc(executionsTable.createdAt))
    .limit(5);

  const recentExecutions = recentRows.map((row) => ({
    id: row.id,
    workflowId: row.workflowId,
    status: row.status,
    logs: JSON.parse(row.logsJson || "[]"),
    trigger: row.trigger,
    createdAt: row.createdAt.toISOString(),
    completedAt: row.completedAt?.toISOString() || null,
  }));

  res.json({
    totalWorkflows,
    activeWorkflows,
    totalExecutions,
    successRate,
    recentExecutions,
  });
});

export default router;
