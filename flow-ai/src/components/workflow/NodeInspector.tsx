import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

interface NodeInspectorProps {
  node: any;
  onChange: (nodeId: string, newConfig: any, newLabel: string) => void;
}

export function NodeInspector({ node, onChange }: NodeInspectorProps) {
  if (!node) {
    return (
      <div className="h-full flex items-center justify-center text-muted-foreground text-sm p-6 text-center">
        Select a node to inspect and configure it.
      </div>
    );
  }

  let config: any = {};
  try {
    config = typeof node.data.config === 'string' ? JSON.parse(node.data.config) : (node.data.config || {});
  } catch (e) {
    config = {};
  }

  const updateConfig = (key: string, value: any) => {
    onChange(node.id, { ...config, [key]: value }, node.data.label);
  };

  const updateLabel = (newLabel: string) => {
    onChange(node.id, config, newLabel);
  };

  return (
    <div className="p-4 space-y-6">
      <div>
        <h3 className="font-semibold text-lg mb-1">Node Configuration</h3>
        <p className="text-xs text-muted-foreground font-mono">{node.type}</p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Node Label</Label>
          <Input 
            value={node.data.label || ""} 
            onChange={(e) => updateLabel(e.target.value)} 
            className="bg-background/50"
          />
        </div>

        {/* Type-specific fields */}
        {node.type === 'trigger.webhook' && (
          <>
            <div className="space-y-2">
              <Label>Path</Label>
              <Input 
                value={config.path || ""} 
                onChange={(e) => updateConfig("path", e.target.value)}
                placeholder="/my-webhook"
              />
            </div>
            <div className="space-y-2">
              <Label>Method</Label>
              <Select value={config.method || "POST"} onValueChange={(v) => updateConfig("method", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="GET">GET</SelectItem>
                  <SelectItem value="POST">POST</SelectItem>
                  <SelectItem value="PUT">PUT</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </>
        )}

        {node.type === 'trigger.schedule' && (
          <>
            <div className="space-y-2">
              <Label>Cron Expression</Label>
              <Input 
                value={config.cron || ""} 
                onChange={(e) => updateConfig("cron", e.target.value)}
                placeholder="0 * * * *"
              />
            </div>
            <div className="space-y-2">
              <Label>Timezone</Label>
              <Input 
                value={config.timezone || "UTC"} 
                onChange={(e) => updateConfig("timezone", e.target.value)}
              />
            </div>
          </>
        )}

        {node.type === 'action.http_request' && (
          <>
            <div className="space-y-2">
              <Label>URL</Label>
              <Input 
                value={config.url || ""} 
                onChange={(e) => updateConfig("url", e.target.value)}
                placeholder="https://api.example.com/data"
              />
            </div>
            <div className="space-y-2">
              <Label>Method</Label>
              <Select value={config.method || "GET"} onValueChange={(v) => updateConfig("method", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="GET">GET</SelectItem>
                  <SelectItem value="POST">POST</SelectItem>
                  <SelectItem value="PUT">PUT</SelectItem>
                  <SelectItem value="DELETE">DELETE</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Headers (JSON)</Label>
              <Textarea 
                value={typeof config.headers === 'string' ? config.headers : JSON.stringify(config.headers || {}, null, 2)} 
                onChange={(e) => updateConfig("headers", e.target.value)}
                className="font-mono text-xs"
              />
            </div>
            <div className="space-y-2">
              <Label>Body (JSON)</Label>
              <Textarea 
                value={typeof config.body === 'string' ? config.body : JSON.stringify(config.body || {}, null, 2)} 
                onChange={(e) => updateConfig("body", e.target.value)}
                className="font-mono text-xs h-32"
              />
            </div>
          </>
        )}

        {node.type === 'action.discord_webhook' && (
          <>
            <div className="space-y-2">
              <Label>Webhook URL</Label>
              <Input 
                value={config.webhookUrl || ""} 
                onChange={(e) => updateConfig("webhookUrl", e.target.value)}
                placeholder="https://discord.com/api/webhooks/..."
              />
            </div>
            <div className="space-y-2">
              <Label>Message</Label>
              <Textarea 
                value={config.message || ""} 
                onChange={(e) => updateConfig("message", e.target.value)}
                placeholder="Message content. Supports templates like {{trigger.body.amount}}"
              />
            </div>
          </>
        )}

        {node.type === 'action.whatsapp_message' && (
          <>
            <div className="space-y-2">
              <Label>To (Phone Number)</Label>
              <Input 
                value={config.to || ""} 
                onChange={(e) => updateConfig("to", e.target.value)}
                placeholder="+1234567890"
              />
            </div>
            <div className="space-y-2">
              <Label>Message</Label>
              <Textarea 
                value={config.message || ""} 
                onChange={(e) => updateConfig("message", e.target.value)}
                placeholder="Message content"
              />
            </div>
          </>
        )}

        {node.type === 'logic.condition' && (
          <>
            <div className="space-y-2">
              <Label>Field Path</Label>
              <Input 
                value={config.field || ""} 
                onChange={(e) => updateConfig("field", e.target.value)}
                placeholder="trigger.body.amount"
              />
            </div>
            <div className="space-y-2">
              <Label>Operator</Label>
              <Select value={config.operator || "eq"} onValueChange={(v) => updateConfig("operator", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="eq">Equals (eq)</SelectItem>
                  <SelectItem value="neq">Not Equals (neq)</SelectItem>
                  <SelectItem value="gt">Greater Than (gt)</SelectItem>
                  <SelectItem value="lt">Less Than (lt)</SelectItem>
                  <SelectItem value="contains">Contains</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Value</Label>
              <Input 
                value={config.value || ""} 
                onChange={(e) => updateConfig("value", e.target.value)}
                placeholder="100"
              />
            </div>
          </>
        )}

        {node.type === 'logic.delay' && (
          <>
            <div className="space-y-2">
              <Label>Duration</Label>
              <Input 
                type="number"
                value={config.duration || 0} 
                onChange={(e) => updateConfig("duration", parseInt(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <Label>Unit</Label>
              <Select value={config.unit || "minutes"} onValueChange={(v) => updateConfig("unit", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="seconds">Seconds</SelectItem>
                  <SelectItem value="minutes">Minutes</SelectItem>
                  <SelectItem value="hours">Hours</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </>
        )}

      </div>
    </div>
  );
}
