import { Handle, Position, NodeProps } from '@xyflow/react';
import { SiDiscord, SiWhatsapp } from "react-icons/si";
import { Globe, Clock, Webhook, GitBranch, Timer, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export const NODE_TYPES = {
  'trigger.webhook': { icon: Webhook, color: 'from-blue-500/20 to-indigo-500/20 border-blue-500/50', iconColor: 'text-blue-400' },
  'trigger.schedule': { icon: Clock, color: 'from-orange-500/20 to-amber-500/20 border-orange-500/50', iconColor: 'text-orange-400' },
  'action.http_request': { icon: Globe, color: 'from-emerald-500/20 to-green-500/20 border-emerald-500/50', iconColor: 'text-emerald-400' },
  'action.discord_webhook': { icon: SiDiscord, color: 'from-[#5865F2]/20 to-purple-500/20 border-[#5865F2]/50', iconColor: 'text-[#5865F2]' },
  'action.whatsapp_message': { icon: SiWhatsapp, color: 'from-[#25D366]/20 to-green-400/20 border-[#25D366]/50', iconColor: 'text-[#25D366]' },
  'logic.condition': { icon: GitBranch, color: 'from-yellow-500/20 to-amber-500/20 border-yellow-500/50', iconColor: 'text-yellow-400' },
  'logic.delay': { icon: Timer, color: 'from-gray-500/20 to-slate-500/20 border-gray-500/50', iconColor: 'text-gray-400' },
};

export function CustomNode({ data, type, selected }: NodeProps) {
  const nodeConfig = NODE_TYPES[type as keyof typeof NODE_TYPES] || { icon: AlertCircle, color: 'from-red-500/20 to-rose-500/20 border-red-500/50', iconColor: 'text-red-400' };
  const Icon = nodeConfig.icon;
  
  const isTrigger = type.startsWith('trigger.');
  const isLogic = type.startsWith('logic.');

  let parsedConfig: any = {};
  try {
    parsedConfig = typeof data.config === 'string' ? JSON.parse(data.config) : data.config;
  } catch (e) {
    // ignore
  }

  return (
    <div className={cn(
      "px-4 py-3 rounded-xl border bg-gradient-to-br backdrop-blur-md min-w-[200px] shadow-lg transition-all",
      nodeConfig.color,
      selected ? "ring-2 ring-primary ring-offset-2 ring-offset-background shadow-primary/20 scale-105" : "hover:border-white/40"
    )}>
      {!isTrigger && (
        <Handle 
          type="target" 
          position={Position.Top} 
          className="w-3 h-3 bg-foreground border-2 border-background" 
        />
      )}
      
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-background/50 flex items-center justify-center border border-white/10">
          <Icon className={cn("w-4 h-4", nodeConfig.iconColor)} />
        </div>
        <div>
          <div className="text-sm font-bold text-foreground">{data.label as string}</div>
          <div className="text-xs text-muted-foreground truncate max-w-[140px]">
            {type.split('.')[1].replace('_', ' ')}
          </div>
        </div>
      </div>

      <Handle 
        type="source" 
        position={Position.Bottom} 
        className="w-3 h-3 bg-foreground border-2 border-background" 
      />
    </div>
  );
}
