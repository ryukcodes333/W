import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import type { ExecutionResult } from "@workspace/api-client-react";

interface ExecutionLogsProps {
  execution: ExecutionResult | null;
  isRunning: boolean;
}

export function ExecutionLogs({ execution, isRunning }: ExecutionLogsProps) {
  if (isRunning) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-muted-foreground p-6">
        <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
        <p className="font-medium text-foreground">Executing workflow...</p>
        <p className="text-sm mt-1">This may take a few moments</p>
      </div>
    );
  }

  if (!execution) {
    return (
      <div className="h-full flex items-center justify-center text-muted-foreground text-sm p-6 text-center">
        Click "Run" to execute this workflow manually and see the logs here.
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-border flex items-center justify-between bg-card">
        <div className="flex items-center gap-3">
          <h3 className="font-semibold">Execution #{execution.executionId}</h3>
          {execution.status === 'success' && <Badge className="bg-green-500/20 text-green-500 hover:bg-green-500/30 border-none">Success</Badge>}
          {execution.status === 'error' && <Badge variant="destructive">Error</Badge>}
          {execution.status === 'running' && <Badge variant="secondary" className="animate-pulse">Running</Badge>}
        </div>
        <span className="text-xs text-muted-foreground">
          {format(new Date(execution.startedAt), "HH:mm:ss.SSS")}
        </span>
      </div>
      
      <ScrollArea className="flex-1 p-4 bg-background/50">
        <div className="space-y-4">
          {execution.logs?.map((log: any, i: number) => (
            <div key={i} className="border border-border rounded-lg bg-card overflow-hidden text-sm shadow-sm">
              <div className="px-4 py-2 border-b border-border/50 flex items-center justify-between bg-white/5">
                <div className="flex items-center gap-2">
                  {log.status === 'success' && <CheckCircle2 className="w-4 h-4 text-green-500" />}
                  {log.status === 'error' && <XCircle className="w-4 h-4 text-red-500" />}
                  {log.status === 'skipped' && <AlertCircle className="w-4 h-4 text-yellow-500" />}
                  <span className="font-mono text-xs">{log.nodeId}</span>
                  <span className="text-muted-foreground">({log.nodeType})</span>
                </div>
                {log.durationMs != null && (
                  <span className="text-xs text-muted-foreground font-mono">{log.durationMs}ms</span>
                )}
              </div>
              
              <div className="p-4 space-y-3">
                {log.error && (
                  <div className="text-red-400 bg-red-500/10 p-2 rounded text-xs font-mono break-all">
                    {log.error}
                  </div>
                )}
                {log.outputJson && (
                  <div>
                    <div className="text-xs font-medium text-muted-foreground mb-1 uppercase tracking-wider">Output</div>
                    <pre className="text-xs text-muted-foreground font-mono bg-background p-2 rounded border border-border overflow-x-auto">
                      {log.outputJson}
                    </pre>
                  </div>
                )}
                {!log.error && !log.outputJson && log.status !== 'skipped' && (
                  <div className="text-xs text-muted-foreground italic">No output</div>
                )}
                {log.status === 'skipped' && (
                  <div className="text-xs text-yellow-500/70 italic">Node execution skipped due to condition</div>
                )}
              </div>
            </div>
          ))}
          
          {(!execution.logs || execution.logs.length === 0) && (
            <div className="text-center text-muted-foreground py-8">
              No logs generated.
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
