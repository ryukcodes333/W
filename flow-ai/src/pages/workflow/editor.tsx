import { useState, useCallback, useEffect, useRef } from "react";
import { useRoute, useLocation, Link } from "wouter";
import { AppLayout } from "@/components/layout/AppLayout";
import {
  useGetWorkflow,
  getGetWorkflowQueryKey,
  useUpdateWorkflow,
  useRunWorkflow,
  useGenerateWorkflow
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  ReactFlow, Background, Controls, MiniMap,
  addEdge, useNodesState, useEdgesState,
  BackgroundVariant,
  type Connection, type Edge, type Node
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { CustomNode } from "@/components/workflow/CustomNode";
import { NodeInspector } from "@/components/workflow/NodeInspector";
import { ExecutionLogs } from "@/components/workflow/ExecutionLogs";
import {
  ArrowLeft, Save, Play, Bot, Sparkles, Loader2, PanelRightClose, PanelRightOpen, Terminal
} from "lucide-react";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";

type FlowNodeData = { label: string; config: string; [key: string]: unknown };
type FlowNode = Node<FlowNodeData>;
type FlowEdge = Edge;

const nodeTypes = {
  'trigger.webhook': CustomNode,
  'trigger.schedule': CustomNode,
  'action.http_request': CustomNode,
  'action.discord_webhook': CustomNode,
  'action.whatsapp_message': CustomNode,
  'logic.condition': CustomNode,
  'logic.delay': CustomNode,
};

export default function WorkflowEditor() {
  const [, params] = useRoute("/workflow/:id");
  const id = params?.id ? parseInt(params.id) : 0;
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [nodes, setNodes, onNodesChange] = useNodesState<FlowNode>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<FlowEdge>([]);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const [workflowName, setWorkflowName] = useState("");
  const [aiPrompt, setAiPrompt] = useState("");
  const [showLogs, setShowLogs] = useState(false);
  const [showInspector, setShowInspector] = useState(true);
  const [latestExecution, setLatestExecution] = useState<any>(null);

  const initRef = useRef<number | null>(null);
  void setLocation;

  const { data: workflow, isLoading } = useGetWorkflow(id, {
    query: { enabled: !!id, queryKey: getGetWorkflowQueryKey(id) }
  });

  const updateMutation = useUpdateWorkflow();
  const runMutation = useRunWorkflow();
  const generateMutation = useGenerateWorkflow();

  useEffect(() => {
    if (workflow && initRef.current !== id) {
      initRef.current = id;
      setWorkflowName(workflow.name);

      const flowNodes: FlowNode[] = (workflow.nodes || []).map(n => ({
        id: n.id,
        type: n.type,
        position: n.position as { x: number; y: number },
        data: { label: n.label || n.type, config: n.config as string || '{}' }
      }));

      const flowEdges: FlowEdge[] = (workflow.edges || []).map(e => ({
        id: e.id,
        source: e.source,
        target: e.target,
        sourceHandle: e.sourceHandle ?? undefined,
        targetHandle: e.targetHandle ?? undefined,
        label: e.label ?? undefined,
      }));

      setNodes(flowNodes);
      setEdges(flowEdges);
    }
  }, [workflow, id, setNodes, setEdges]);

  const onConnect = useCallback(
    (params: Edge | Connection) => setEdges(eds => addEdge(params, eds)),
    [setEdges],
  );

  const handleNodeClick = useCallback((_event: React.MouseEvent, node: FlowNode) => {
    setSelectedNodeId(node.id);
    setShowInspector(true);
  }, []);

  const handlePaneClick = useCallback(() => {
    setSelectedNodeId(null);
  }, []);

  const handleSave = async () => {
    try {
      const formattedNodes = nodes.map(n => ({
        id: n.id,
        type: n.type || 'unknown',
        label: n.data.label,
        position: n.position,
        config: typeof n.data.config === 'string' ? n.data.config : JSON.stringify(n.data.config || {})
      }));

      const formattedEdges = edges.map(e => ({
        id: e.id,
        source: e.source,
        target: e.target,
        sourceHandle: e.sourceHandle ?? undefined,
        targetHandle: e.targetHandle ?? undefined,
        label: typeof e.label === 'string' ? e.label : undefined,
      }));

      await updateMutation.mutateAsync({
        id,
        data: {
          name: workflowName,
          nodes: formattedNodes,
          edges: formattedEdges
        }
      });

      toast({ title: "Saved", description: "Workflow saved successfully." });

      queryClient.setQueryData(getGetWorkflowQueryKey(id), (old: any) => {
        if (!old) return old;
        return { ...old, name: workflowName, nodes: formattedNodes, edges: formattedEdges, updatedAt: new Date().toISOString() };
      });

    } catch (e: any) {
      toast({ title: "Failed to save", description: e.message || "An error occurred", variant: "destructive" });
    }
  };

  const handleRun = async () => {
    setShowLogs(true);
    setLatestExecution(null);
    try {
      const result = await runMutation.mutateAsync({
        id,
        data: { payloadJson: "{}" }
      });
      setLatestExecution(result);
    } catch (e: any) {
      toast({ title: "Execution failed", description: e.message || "An error occurred running the workflow", variant: "destructive" });
    }
  };

  const handleRegenerate = async () => {
    if (!aiPrompt.trim()) return;
    try {
      const updated = await generateMutation.mutateAsync({
        id,
        data: { prompt: aiPrompt }
      });

      const flowNodes: FlowNode[] = (updated.nodes || []).map(n => ({
        id: n.id,
        type: n.type,
        position: n.position as { x: number; y: number },
        data: { label: n.label || n.type, config: n.config as string || '{}' }
      }));

      const flowEdges: FlowEdge[] = (updated.edges || []).map(e => ({
        id: e.id,
        source: e.source,
        target: e.target,
        sourceHandle: e.sourceHandle ?? undefined,
        targetHandle: e.targetHandle ?? undefined,
        label: e.label ?? undefined,
      }));

      setNodes(flowNodes);
      setEdges(flowEdges);
      setWorkflowName(updated.name);
      setAiPrompt("");
      setSelectedNodeId(null);

      toast({ title: "Regenerated", description: "Workflow has been updated by AI." });
      queryClient.setQueryData(getGetWorkflowQueryKey(id), updated);

    } catch (e: any) {
      toast({ title: "Generation failed", description: e.message || "An error occurred", variant: "destructive" });
    }
  };

  const updateNodeConfig = useCallback((nodeId: string, newConfig: any, newLabel: string) => {
    setNodes(nds =>
      nds.map(n => {
        if (n.id !== nodeId) return n;
        return {
          ...n,
          data: {
            ...n.data,
            label: newLabel,
            config: typeof newConfig === 'string' ? newConfig : JSON.stringify(newConfig)
          }
        };
      })
    );
  }, [setNodes]);

  if (isLoading) {
    return (
      <AppLayout>
        <div className="h-full flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  if (!workflow) {
    return (
      <AppLayout>
        <div className="p-8">Workflow not found</div>
      </AppLayout>
    );
  }

  const selectedNode = selectedNodeId ? nodes.find(n => n.id === selectedNodeId) ?? null : null;

  return (
    <AppLayout>
      <div className="h-[calc(100vh-4rem)] md:h-screen flex flex-col bg-background overflow-hidden">

        {/* Top Header */}
        <header className="flex-none h-16 border-b border-border bg-card flex items-center justify-between px-4">
          <div className="flex items-center gap-4 flex-1">
            <Link href="/dashboard">
              <Button variant="ghost" size="icon" className="hover:bg-white/5">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <Input
              value={workflowName}
              onChange={e => setWorkflowName(e.target.value)}
              className="max-w-[300px] h-9 bg-background/50 border-transparent hover:border-border focus:border-primary transition-colors text-base font-semibold"
            />
          </div>

          <div className="flex-1 max-w-xl mx-4 hidden md:flex">
            <div className="relative w-full group">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/50 to-indigo-500/50 rounded-lg blur opacity-20 group-focus-within:opacity-50 transition duration-500" />
              <div className="relative flex items-center">
                <Bot className="w-4 h-4 text-primary absolute left-3" />
                <Input
                  value={aiPrompt}
                  onChange={e => setAiPrompt(e.target.value)}
                  placeholder="Regenerate this workflow with AI..."
                  className="w-full bg-background border-border pl-10 pr-24 h-9 shadow-inner"
                  onKeyDown={e => { if (e.key === 'Enter') handleRegenerate(); }}
                />
                <Button
                  size="sm"
                  className="absolute right-1 h-7 bg-primary text-primary-foreground hover:bg-primary/90"
                  onClick={handleRegenerate}
                  disabled={!aiPrompt.trim() || generateMutation.isPending}
                >
                  {generateMutation.isPending
                    ? <Loader2 className="w-3 h-3 animate-spin" />
                    : <Sparkles className="w-3 h-3" />}
                </Button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-1 justify-end">
            <Button
              variant="outline"
              onClick={() => setShowLogs(!showLogs)}
              className={showLogs ? "bg-white/10" : ""}
            >
              <Terminal className="w-4 h-4 mr-2" />
              Logs
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowInspector(!showInspector)}
              className={showInspector ? "bg-white/10" : ""}
            >
              {showInspector ? <PanelRightClose className="w-4 h-4" /> : <PanelRightOpen className="w-4 h-4" />}
            </Button>
            <Button
              variant="secondary"
              onClick={handleSave}
              disabled={updateMutation.isPending}
              className="bg-white/5 hover:bg-white/10 text-foreground border border-border"
            >
              {updateMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Save
            </Button>
            <Button
              onClick={handleRun}
              disabled={runMutation.isPending}
              className="bg-primary hover:bg-primary/90 shadow-[0_0_15px_rgba(59,130,246,0.3)] text-primary-foreground"
            >
              {runMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Play className="w-4 h-4 mr-2" />}
              Run
            </Button>
          </div>
        </header>

        {/* Main Editor Area */}
        <div className="flex-1 relative flex overflow-hidden">
          <ResizablePanelGroup direction="horizontal">
            <ResizablePanel defaultSize={showInspector ? 75 : 100} className="relative">
              <ResizablePanelGroup direction="vertical">
                <ResizablePanel defaultSize={showLogs ? 70 : 100}>
                  <ReactFlow
                    nodes={nodes}
                    edges={edges}
                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
                    onConnect={onConnect}
                    nodeTypes={nodeTypes as any}
                    onNodeClick={handleNodeClick as any}
                    onPaneClick={handlePaneClick}
                    fitView
                    className="bg-background"
                    colorMode="dark"
                  >
                    <Background color="#ffffff" gap={20} size={1} variant={BackgroundVariant.Dots} className="opacity-10" />
                    <Controls className="bg-card border-border" />
                    <MiniMap className="bg-card border-border" nodeColor="#3b82f6" />
                  </ReactFlow>
                </ResizablePanel>

                {showLogs && (
                  <>
                    <ResizableHandle className="bg-border" />
                    <ResizablePanel defaultSize={30} minSize={20} className="bg-card/50 border-t border-border">
                      <ExecutionLogs execution={latestExecution} isRunning={runMutation.isPending} />
                    </ResizablePanel>
                  </>
                )}
              </ResizablePanelGroup>
            </ResizablePanel>

            {showInspector && (
              <>
                <ResizableHandle className="bg-border w-[1px]" />
                <ResizablePanel defaultSize={25} minSize={20} maxSize={40} className="bg-card border-l border-border h-full overflow-y-auto">
                  <NodeInspector
                    node={selectedNode}
                    onChange={updateNodeConfig}
                  />
                </ResizablePanel>
              </>
            )}
          </ResizablePanelGroup>
        </div>
      </div>
    </AppLayout>
  );
}
