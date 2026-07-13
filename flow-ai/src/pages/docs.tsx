import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { SiDiscord, SiWhatsapp } from "react-icons/si";
import { Globe, Clock, Webhook, Timer, GitBranch, Zap, BookOpen, Terminal, Key, ChevronRight, Info, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Link } from "wouter";

export default function Docs() {
  return (
    <AppLayout>
      <div className="p-6 lg:p-10 max-w-5xl mx-auto space-y-8">
        <div className="border-b border-border pb-6">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <BookOpen className="w-4 h-4" />
            <span>FlowAI Documentation</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight">Documentation</h1>
          <p className="text-muted-foreground mt-2 text-lg max-w-2xl">
            Everything you need to build, run, and monitor AI-generated automation workflows.
          </p>
        </div>

        <Tabs defaultValue="getting-started" className="w-full">
          <TabsList className="w-full justify-start border-b border-border bg-transparent p-0 rounded-none h-auto gap-1 flex-wrap">
            {[
              { value: "getting-started", label: "Getting Started" },
              { value: "nodes", label: "Node Reference" },
              { value: "ai", label: "AI Generation" },
              { value: "api", label: "API & Webhooks" },
              { value: "faq", label: "FAQ" },
            ].map(tab => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-foreground rounded-none px-4 py-2.5 text-muted-foreground hover:text-foreground transition-colors"
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* ── GETTING STARTED ── */}
          <TabsContent value="getting-started" className="mt-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { step: "01", icon: <Zap className="w-5 h-5 text-primary" />, title: "Describe", body: "Type what you want in plain English on the New Workflow page. No code required." },
                { step: "02", icon: <GitBranch className="w-5 h-5 text-indigo-400" />, title: "Edit", body: "Click any node in the visual canvas to configure it. Adjust settings in the right panel." },
                { step: "03", icon: <CheckCircle2 className="w-5 h-5 text-green-400" />, title: "Run", body: "Hit Run to execute manually, or activate the workflow to trigger automatically." },
              ].map(s => (
                <Card key={s.step} className="bg-card border-border relative overflow-hidden">
                  <div className="absolute top-3 right-3 text-5xl font-black text-white/[0.04] leading-none select-none">{s.step}</div>
                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-2">
                      {s.icon}
                      <CardTitle className="text-base">{s.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{s.body}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-primary" />
                  Your First Workflow — Quickstart
                </CardTitle>
                <CardDescription>From zero to running in under 2 minutes.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5 text-sm text-muted-foreground leading-relaxed">
                <Step n={1} title="Create an account">
                  Go to <InlineLink href="/register">Register</InlineLink> and sign up with your email and password.
                </Step>
                <Step n={2} title="Generate a workflow">
                  Click <strong className="text-foreground">New Workflow</strong> in the sidebar. In the text area, type something like:
                  <CodeBlock>When a webhook is received, check if the amount field is greater than 50, then send a Discord notification with the order details.</CodeBlock>
                  Click <strong className="text-foreground">Generate</strong>.
                </Step>
                <Step n={3} title="Configure your nodes">
                  The AI will build a 3-node graph. Click the <Badge variant="outline" className="text-[#5865F2] border-[#5865F2]/30 font-mono text-xs">Discord Webhook</Badge> node and paste your Discord webhook URL into the inspector panel on the right.
                </Step>
                <Step n={4} title="Run it">
                  Click <strong className="text-foreground">Run</strong> in the top bar. The execution logs will appear in the bottom panel showing each node's output.
                </Step>
                <Step n={5} title="Activate for automatic triggers">
                  Toggle <strong className="text-foreground">Active</strong> on the Dashboard to enable automatic triggering based on the workflow's trigger node (schedule or webhook).
                </Step>
              </CardContent>
            </Card>

            <Card className="bg-blue-500/10 border-blue-500/20">
              <CardContent className="pt-4 pb-4 flex gap-3 text-sm text-blue-200">
                <Info className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                <p>The AI uses a smart fallback — even without a Gemini API key, FlowAI will generate a structurally correct workflow graph. Add <code className="bg-white/10 px-1 rounded">GEMINI_API_KEY</code> to your secrets for fully natural-language-aware generation.</p>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── NODE REFERENCE ── */}
          <TabsContent value="nodes" className="mt-8 space-y-6">
            <p className="text-sm text-muted-foreground">FlowAI has 7 built-in node types split across three categories. Every node stores its configuration as JSON.</p>

            <SectionLabel>Triggers — start a workflow</SectionLabel>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <NodeCard
                title="Webhook Trigger"
                type="trigger.webhook"
                badge="trigger"
                badgeColor="indigo"
                icon={<Webhook className="w-5 h-5 text-indigo-400" />}
                description="Listens for an inbound HTTP POST request at a fixed path. Any JSON body sent to that path is forwarded as the execution payload."
                fields={[
                  { name: "path", type: "string", note: 'e.g. "/webhook/github-pr"' },
                  { name: "method", type: "GET | POST | PUT", note: "defaults to POST" },
                ]}
              />
              <NodeCard
                title="Schedule Trigger"
                type="trigger.schedule"
                badge="trigger"
                badgeColor="indigo"
                icon={<Clock className="w-5 h-5 text-orange-400" />}
                description="Fires the workflow on a cron schedule. The workflow must be Active for the schedule to run."
                fields={[
                  { name: "cron", type: "string", note: 'standard 5-part cron, e.g. "0 9 * * 1-5"' },
                  { name: "timezone", type: "string", note: 'e.g. "UTC" or "America/New_York"' },
                ]}
              />
            </div>

            <SectionLabel>Actions — do something</SectionLabel>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <NodeCard
                title="HTTP Request"
                type="action.http_request"
                badge="action"
                badgeColor="green"
                icon={<Globe className="w-5 h-5 text-green-400" />}
                description="Makes an outbound HTTP call to any URL. Use this to call any external REST API."
                fields={[
                  { name: "url", type: "string", note: "full URL including https://" },
                  { name: "method", type: "GET | POST | PUT | DELETE", note: "" },
                  { name: "headers", type: "JSON string", note: 'e.g. \'{"Authorization":"Bearer xxx"}\'' },
                  { name: "body", type: "JSON string", note: "request body, ignored for GET" },
                ]}
              />
              <NodeCard
                title="Discord Webhook"
                type="action.discord_webhook"
                badge="action"
                badgeColor="green"
                icon={<SiDiscord className="w-5 h-5 text-[#5865F2]" />}
                description="Posts a message to a Discord channel via an Incoming Webhook URL."
                fields={[
                  { name: "webhookUrl", type: "string", note: "from Discord Channel Settings → Integrations" },
                  { name: "message", type: "string", note: "supports Discord markdown" },
                ]}
              />
              <NodeCard
                title="WhatsApp Message"
                type="action.whatsapp_message"
                badge="action"
                badgeColor="green"
                icon={<SiWhatsapp className="w-5 h-5 text-[#25D366]" />}
                description="Sends a WhatsApp message via a compatible messaging API (e.g. Twilio, WhatsApp Cloud API)."
                fields={[
                  { name: "to", type: "string", note: "E.164 format, e.g. +14155238886" },
                  { name: "message", type: "string", note: "plain text message body" },
                ]}
              />
            </div>

            <SectionLabel>Logic — control flow</SectionLabel>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <NodeCard
                title="Condition"
                type="logic.condition"
                badge="logic"
                badgeColor="yellow"
                icon={<GitBranch className="w-5 h-5 text-yellow-400" />}
                description="Evaluates a condition on the execution context. If true, the workflow continues to connected nodes."
                fields={[
                  { name: "field", type: "string", note: "dot-notation key on the payload, e.g. action" },
                  { name: "operator", type: "eq | neq | gt | lt | gte | lte | contains", note: "" },
                  { name: "value", type: "string", note: "the value to compare against" },
                ]}
              />
              <NodeCard
                title="Delay"
                type="logic.delay"
                badge="logic"
                badgeColor="yellow"
                icon={<Timer className="w-5 h-5 text-gray-400" />}
                description="Pauses execution for a fixed amount of time before passing the payload to the next node."
                fields={[
                  { name: "duration", type: "number", note: "positive integer" },
                  { name: "unit", type: "seconds | minutes | hours", note: "" },
                ]}
              />
            </div>
          </TabsContent>

          {/* ── AI GENERATION ── */}
          <TabsContent value="ai" className="mt-8 space-y-6">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-primary" />
                  How AI Generation Works
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-muted-foreground leading-relaxed">
                <p>When you type a description, FlowAI sends your prompt to the Gemini API with a structured system prompt that constrains the output to valid node types and JSON schema. The model returns a workflow object that is validated and saved directly to your account.</p>
                <p>You can regenerate at any time from inside the editor — type a new instruction in the AI bar at the top and press Enter or click the sparkle button. The existing graph is replaced.</p>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-base">Example Prompts That Work Well</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  "Every weekday at 9AM, fetch my team's status from our API and post a summary to Discord.",
                  "When a webhook is received with action = 'payment_failed', wait 10 minutes, then send a WhatsApp alert.",
                  "Monitor an endpoint every 30 minutes. If it returns a non-200 status, send a Discord alert immediately.",
                  "On the first of every month, call our billing API and send the invoice total to our finance Slack channel.",
                  "When a new GitHub PR webhook arrives, check if the author field equals 'dependabot', and if so post to our #deps Discord channel.",
                ].map((prompt, i) => (
                  <div key={i} className="flex gap-3 p-3 rounded-lg bg-background border border-border/50 text-sm">
                    <ChevronRight className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                    <p className="text-muted-foreground italic">"{prompt}"</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="bg-amber-500/10 border-amber-500/20">
              <CardContent className="pt-4 pb-4 flex gap-3 text-sm text-amber-200">
                <AlertTriangle className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
                <p>AI generation works best when you mention specific node types: <em>webhook, schedule, HTTP request, Discord, WhatsApp, condition, delay</em>. Vague prompts like "automate my business" will produce a generic scaffold.</p>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── API & WEBHOOKS ── */}
          <TabsContent value="api" className="mt-8 space-y-6">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Key className="w-5 h-5 text-primary" />
                  Authentication
                </CardTitle>
                <CardDescription>All API calls require a Bearer token obtained from <code className="text-xs">/api/auth/login</code>.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <CodeBlock>{`POST /api/auth/login
Content-Type: application/json

{
  "email": "you@example.com",
  "password": "yourpassword"
}

→ 200 OK
{
  "token": "eyJ...",
  "user": { "id": 1, "email": "you@example.com" }
}`}</CodeBlock>
                <p className="text-muted-foreground">Pass the token in every subsequent request:</p>
                <CodeBlock>Authorization: Bearer eyJ...</CodeBlock>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Terminal className="w-5 h-5 text-green-400" />
                  REST Endpoints
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <EndpointRow method="GET" path="/api/workflows" note="List all your workflows" />
                <EndpointRow method="POST" path="/api/workflows" note="Create a new workflow" />
                <EndpointRow method="GET" path="/api/workflows/:id" note="Get a single workflow with nodes and edges" />
                <EndpointRow method="PUT" path="/api/workflows/:id" note="Update name, nodes, edges, or active flag" />
                <EndpointRow method="DELETE" path="/api/workflows/:id" note="Delete a workflow permanently" />
                <EndpointRow method="POST" path="/api/workflows/:id/run" note="Manually trigger an execution" />
                <EndpointRow method="GET" path="/api/workflows/:id/executions" note="List past executions (latest first)" />
                <EndpointRow method="POST" path="/api/generate" note="Generate a new workflow from a prompt" />
                <EndpointRow method="POST" path="/api/generate/:id" note="Regenerate an existing workflow from a prompt" />
                <EndpointRow method="GET" path="/api/stats" note="Dashboard stats (total, active, runs)" />
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Webhook className="w-5 h-5 text-indigo-400" />
                  Triggering Webhooks
                </CardTitle>
                <CardDescription>Send data into a workflow that starts with a <code className="text-xs">trigger.webhook</code> node.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <p className="text-muted-foreground">
                  Any active workflow with a webhook trigger will respond to POST requests at its configured path.
                </p>
                <CodeBlock>{`curl -X POST https://your-flowai.replit.app/api/run \\
  -H "Authorization: Bearer eyJ..." \\
  -H "Content-Type: application/json" \\
  -d '{"payloadJson": "{\\"action\\":\\"opened\\",\\"amount\\":99.99}"}'`}</CodeBlock>
                <p className="text-muted-foreground">The entire <code className="bg-white/5 px-1 rounded">payloadJson</code> string is parsed and made available to condition and action nodes as the execution context.</p>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── FAQ ── */}
          <TabsContent value="faq" className="mt-8 space-y-4">
            {[
              {
                q: "Does FlowAI require a Gemini API key?",
                a: "No. FlowAI ships with a smart stub that generates structurally valid workflows without any API key. Set GEMINI_API_KEY in your Replit secrets to unlock full natural-language-aware generation with Gemini 2.0 Flash."
              },
              {
                q: "Where are workflow configurations stored?",
                a: "Nodes and edges are stored as JSON strings in a PostgreSQL database (Replit's built-in managed Postgres). The schema lives in lib/db/src/schema. Nothing leaves your Replit environment unless you intentionally call an external URL in an HTTP Request node."
              },
              {
                q: "What happens when I click Run?",
                a: "The workflow engine (artifacts/api-server/src/lib/engine.ts) walks the node graph depth-first, starting from the first trigger node. Each node type has a dedicated handler that executes its logic and passes context to the next node. Execution results are stored in the executions table."
              },
              {
                q: "Can I run multiple workflows at once?",
                a: "Yes. Each Run call is independent. Concurrent executions of the same workflow are supported — every execution gets its own row in the executions table with a unique ID."
              },
              {
                q: "Is there rate limiting on AI generation?",
                a: "FlowAI itself applies no rate limits. If you supply a GEMINI_API_KEY, the limits are those of your Google AI Studio / Vertex AI quota."
              },
              {
                q: "How do I add a new node type?",
                a: "Add the handler to the nodeHandlers map in artifacts/api-server/src/lib/engine.ts, register the visual component in artifacts/flow-ai/src/components/workflow/CustomNode.tsx, and add it to the nodeTypes map in the editor. No codegen step is required."
              },
              {
                q: "Can I export my workflows?",
                a: "Each workflow is plain JSON (nodes + edges). Copy the raw values from the GET /api/workflows/:id response and import them anywhere that accepts ReactFlow-compatible node/edge arrays."
              },
            ].map((item, i) => (
              <Card key={i} className="bg-card border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-start gap-2">
                    <span className="text-primary mt-0.5">Q.</span>
                    {item.q}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.a}</p>
                </CardContent>
              </Card>
            ))}
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 mt-2">
      <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{children}</span>
      <div className="flex-1 h-px bg-border" />
    </div>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-4">
      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 text-primary text-xs font-bold flex items-center justify-center mt-0.5">{n}</div>
      <div>
        <p className="font-medium text-foreground mb-1">{title}</p>
        <div className="text-muted-foreground">{children}</div>
      </div>
    </div>
  );
}

function CodeBlock({ children }: { children: React.ReactNode }) {
  return (
    <pre className="bg-background rounded-lg p-4 border border-border font-mono text-xs overflow-x-auto text-muted-foreground leading-relaxed whitespace-pre-wrap">
      {children}
    </pre>
  );
}

function InlineLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="text-primary hover:underline">{children}</Link>
  );
}

function EndpointRow({ method, path, note }: { method: string; path: string; note: string }) {
  const color: Record<string, string> = {
    GET: "text-green-400 bg-green-400/10",
    POST: "text-blue-400 bg-blue-400/10",
    PUT: "text-yellow-400 bg-yellow-400/10",
    DELETE: "text-red-400 bg-red-400/10",
  };
  return (
    <div className="flex items-start gap-3 py-2 border-b border-border/50 last:border-0">
      <span className={`text-xs font-bold font-mono px-2 py-0.5 rounded flex-shrink-0 mt-0.5 ${color[method]}`}>{method}</span>
      <code className="text-xs text-foreground flex-shrink-0">{path}</code>
      <span className="text-xs text-muted-foreground">{note}</span>
    </div>
  );
}

interface NodeField {
  name: string;
  type: string;
  note: string;
}

function NodeCard({ title, type, badge, badgeColor, icon, description, fields }: {
  title: string;
  type: string;
  badge: string;
  badgeColor: "indigo" | "green" | "yellow";
  icon: React.ReactNode;
  description: string;
  fields: NodeField[];
}) {
  const colors: Record<string, string> = {
    indigo: "text-indigo-400 border-indigo-400/30 bg-indigo-400/10",
    green: "text-green-400 border-green-400/30 bg-green-400/10",
    yellow: "text-yellow-400 border-yellow-400/30 bg-yellow-400/10",
  };
  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            {icon}
            <CardTitle className="text-base">{title}</CardTitle>
          </div>
          <Badge variant="outline" className={`text-xs capitalize ${colors[badgeColor]}`}>{badge}</Badge>
        </div>
        <CardDescription className="font-mono text-xs">{type}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">{description}</p>
        <div className="bg-background/50 rounded-lg border border-border/50 overflow-hidden">
          <div className="px-3 py-1.5 border-b border-border/50 text-xs font-semibold text-muted-foreground">Config fields</div>
          <table className="w-full text-xs">
            <tbody>
              {fields.map(f => (
                <tr key={f.name} className="border-b border-border/30 last:border-0">
                  <td className="px-3 py-2 font-mono text-foreground font-medium">{f.name}</td>
                  <td className="px-3 py-2 text-primary/80 font-mono">{f.type}</td>
                  <td className="px-3 py-2 text-muted-foreground">{f.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
