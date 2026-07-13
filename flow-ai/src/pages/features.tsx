import { Link } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  ArrowRight, Bot, Zap, Network, ShieldCheck, GitBranch,
  Timer, Globe, Webhook, Clock, Play, Terminal, Eye, Cpu, Layers, RefreshCw
} from "lucide-react";
import { SiDiscord, SiWhatsapp } from "react-icons/si";

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: { opacity: 1, y: 0 }
};

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } }
};

const sections = [
  {
    badge: "AI Engine",
    heading: "Plain English → Production Workflow",
    sub: "Describe any automation in natural language. The AI generates a fully-wired node graph — triggers, conditions, actions, and delays — in under a second.",
    icon: <Bot className="w-8 h-8" />,
    color: "text-white",
    bg: "bg-white/5",
    bullets: [
      "Gemini 2.0 Flash powered generation",
      "Understands context, not just keywords",
      "Regenerate or refine at any time from the editor",
      "Smart fallback generation when offline",
    ],
    demo: (
      <div className="rounded-xl border border-white/10 bg-background/50 p-5 font-mono text-sm space-y-2">
        <p className="text-muted-foreground text-xs uppercase tracking-widest mb-3">Prompt</p>
        <p className="text-white/90 leading-relaxed">"Every Monday at 9AM, fetch our sales API and post a summary to Discord. If revenue is below target, also send a WhatsApp alert."</p>
        <div className="border-t border-white/8 my-3" />
        <p className="text-muted-foreground text-xs uppercase tracking-widest mb-3">Generated</p>
        <div className="space-y-1.5">
          {["trigger.schedule (cron: 0 9 * * 1)", "action.http_request → /api/sales", "logic.condition → revenue < target", "action.discord_webhook", "action.whatsapp_message"].map((n, i) => (
            <div key={i} className="flex items-center gap-2 text-xs">
              <span className="w-5 h-5 rounded bg-white/8 flex items-center justify-center text-white/40 flex-shrink-0">{i + 1}</span>
              <code className="text-white/70">{n}</code>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    badge: "Visual Editor",
    heading: "ReactFlow Canvas — Drag, Connect, Inspect",
    sub: "Every workflow opens in a full visual editor. Drag nodes, draw connections, and configure everything without leaving the browser.",
    icon: <Network className="w-8 h-8" />,
    color: "text-white",
    bg: "bg-white/5",
    bullets: [
      "ReactFlow-powered interactive canvas",
      "Click any node to inspect and edit config",
      "Real-time AI regeneration from the editor toolbar",
      "Minimap + auto-layout + keyboard shortcuts",
    ],
    demo: (
      <div className="rounded-xl border border-white/10 bg-background/50 p-5 space-y-3">
        <p className="text-muted-foreground text-xs uppercase tracking-widest mb-3">Node inspector</p>
        {[
          { type: "trigger.webhook", config: { path: "/webhook/sales", method: "POST" }, color: "border-l-violet-500" },
          { type: "logic.condition", config: { field: "revenue", operator: "lt", value: "5000" }, color: "border-l-yellow-500" },
          { type: "action.discord_webhook", config: { message: "Weekly sales update ready!" }, color: "border-l-indigo-500" },
        ].map((node, i) => (
          <div key={i} className={`border-l-2 ${node.color} pl-3 py-2 bg-white/3 rounded-r-lg`}>
            <p className="text-xs font-mono text-white/60 mb-1">{node.type}</p>
            <pre className="text-xs text-white/40 font-mono">{JSON.stringify(node.config, null, 2)}</pre>
          </div>
        ))}
      </div>
    ),
  },
  {
    badge: "Execution Engine",
    heading: "Fast, Observable, Reliable",
    sub: "Every run is tracked. View real-time per-node logs, execution status, input/output payloads, and duration — all in the editor.",
    icon: <Zap className="w-8 h-8" />,
    color: "text-white",
    bg: "bg-white/5",
    bullets: [
      "Sub-100ms median node execution",
      "Per-node execution logs with payload inspection",
      "Full execution history with timestamps",
      "Graceful error handling — failed nodes don't crash the run",
    ],
    demo: (
      <div className="rounded-xl border border-white/10 bg-background/50 p-5 font-mono text-xs space-y-2">
        <p className="text-muted-foreground uppercase tracking-widest mb-3">Execution #142</p>
        {[
          { node: "trigger.webhook", status: "success", ms: 3, out: '{"action":"opened"}' },
          { node: "logic.condition", status: "success", ms: 1, out: '{"result":true}' },
          { node: "action.discord_webhook", status: "success", ms: 187, out: '{"ok":true}' },
        ].map((log, i) => (
          <div key={i} className="flex items-start gap-2 py-1.5 border-b border-white/5 last:border-0">
            <span className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${log.status === "success" ? "bg-green-400" : "bg-red-400"}`} />
            <div className="flex-1 min-w-0">
              <span className="text-white/70">{log.node}</span>
              <span className="text-white/30 ml-2">{log.ms}ms</span>
              <div className="text-white/30 truncate mt-0.5">{log.out}</div>
            </div>
          </div>
        ))}
      </div>
    ),
  },
];

const nodeTypes = [
  { icon: <Webhook className="w-5 h-5" />, name: "Webhook Trigger", type: "trigger.webhook", desc: "Receive HTTP requests and use the body as workflow payload.", color: "text-violet-400 bg-violet-400/8 border-violet-400/20" },
  { icon: <Clock className="w-5 h-5" />, name: "Schedule Trigger", type: "trigger.schedule", desc: "Run on any cron schedule — from every minute to once a year.", color: "text-orange-400 bg-orange-400/8 border-orange-400/20" },
  { icon: <Globe className="w-5 h-5" />, name: "HTTP Request", type: "action.http_request", desc: "Call any REST API with custom headers, method, and body.", color: "text-green-400 bg-green-400/8 border-green-400/20" },
  { icon: <SiDiscord className="w-5 h-5" />, name: "Discord Webhook", type: "action.discord_webhook", desc: "Post messages to any Discord channel via incoming webhook.", color: "text-indigo-400 bg-indigo-400/8 border-indigo-400/20" },
  { icon: <SiWhatsapp className="w-5 h-5" />, name: "WhatsApp Message", type: "action.whatsapp_message", desc: "Send WhatsApp messages via compatible messaging APIs.", color: "text-emerald-400 bg-emerald-400/8 border-emerald-400/20" },
  { icon: <GitBranch className="w-5 h-5" />, name: "Condition", type: "logic.condition", desc: "Branch execution based on a field comparison — eq, neq, gt, lt, contains.", color: "text-yellow-400 bg-yellow-400/8 border-yellow-400/20" },
  { icon: <Timer className="w-5 h-5" />, name: "Delay", type: "logic.delay", desc: "Pause execution for seconds, minutes, or hours before continuing.", color: "text-slate-400 bg-slate-400/8 border-slate-400/20" },
];

const extras = [
  { icon: <ShieldCheck className="w-5 h-5" />, title: "HMAC Authentication", desc: "Every API call uses HMAC SHA-256 signed tokens. No plaintext secrets in requests." },
  { icon: <Eye className="w-5 h-5" />, title: "Full Audit Trail", desc: "Every execution is stored with node-level logs. Export or query via the REST API." },
  { icon: <Terminal className="w-5 h-5" />, title: "Full REST API", desc: "Everything in the UI is available via API. Integrate FlowAI into your existing toolchain." },
  { icon: <RefreshCw className="w-5 h-5" />, title: "Regeneration", desc: "Re-run the AI on an existing workflow with a new prompt to update it without losing your edits." },
  { icon: <Cpu className="w-5 h-5" />, title: "Execution History", desc: "Browse, filter and inspect all past runs with per-node input/output JSON." },
  { icon: <Layers className="w-5 h-5" />, title: "Unlimited Workflows", desc: "Create as many workflows as you need. No per-workflow pricing, no artificial caps." },
  { icon: <Play className="w-5 h-5 fill-current" />, title: "Manual Trigger", desc: "Run any workflow on-demand via the editor or the REST API with a custom payload." },
  { icon: <Network className="w-5 h-5" />, title: "Visual MiniMap", desc: "Navigate large graphs quickly with the built-in minimap and fit-to-view controls." },
];

export default function Features() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* NAV */}
      <nav className="fixed top-0 w-full border-b border-white/5 bg-background/70 backdrop-blur-xl z-50">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded silver-glow-sm" style={{ background: "linear-gradient(135deg, #c8c8d8 0%, #888898 100%)" }} />
            <span className="font-bold text-base tracking-widest">FlowAI</span>
          </Link>
          <div className="hidden md:flex items-center gap-1">
            {[{ href: "/features", l: "Features" }, { href: "/pricing", l: "Pricing" }, { href: "/blog", l: "Blog" }, { href: "/docs", l: "Docs" }].map(i => (
              <Link key={i.href} href={i.href} className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-white transition-colors rounded-lg hover:bg-white/5">{i.l}</Link>
            ))}
          </div>
          <Link href="/register"><Button className="bg-primary text-primary-foreground hover:bg-primary/90 silver-glow-sm font-semibold">Get Started <ArrowRight className="ml-1.5 w-4 h-4" /></Button></Link>
        </div>
      </nav>

      {/* HERO */}
      <section className="pt-40 pb-24 container mx-auto px-6 text-center">
        <motion.div variants={stagger} initial="hidden" animate="visible">
          <motion.p variants={fadeUp} transition={{ duration: 0.5 }} className="text-xs font-semibold text-muted-foreground uppercase tracking-[0.2em] mb-4">Features</motion.p>
          <motion.h1 variants={fadeUp} transition={{ duration: 0.6, delay: 0.05 }} className="text-5xl lg:text-7xl font-black tracking-tight mb-6">
            Everything you need.<br /><span className="silver-text">Nothing you don't.</span>
          </motion.h1>
          <motion.p variants={fadeUp} transition={{ duration: 0.5, delay: 0.1 }} className="text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed mb-10">
            FlowAI packs AI generation, a visual editor, a fast execution engine, and full observability into one self-contained platform.
          </motion.p>
          <motion.div variants={fadeUp} transition={{ duration: 0.5, delay: 0.15 }} className="flex gap-4 justify-center">
            <Link href="/register"><Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 silver-glow font-bold h-13 px-8">Start free <ArrowRight className="ml-2 w-4 h-4" /></Button></Link>
            <Link href="/docs"><Button size="lg" variant="outline" className="border-white/10 hover:bg-white/5 h-13 px-8">Read the docs</Button></Link>
          </motion.div>
        </motion.div>
      </section>

      {/* DEEP FEATURE SECTIONS */}
      <section className="py-8 container mx-auto px-6 space-y-8">
        {sections.map((s, i) => (
          <motion.div
            key={s.badge}
            className={`rounded-3xl border border-white/8 overflow-hidden grid lg:grid-cols-2 gap-0`}
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className={`p-10 lg:p-14 flex flex-col justify-center ${i % 2 === 1 ? "lg:order-2" : ""}`}>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground mb-4">{s.badge}</span>
              <h2 className="text-3xl font-black tracking-tight mb-4 leading-tight">{s.heading}</h2>
              <p className="text-muted-foreground leading-relaxed mb-7">{s.sub}</p>
              <ul className="space-y-2.5">
                {s.bullets.map(b => (
                  <li key={b} className="flex items-center gap-3 text-sm">
                    <span className="w-5 h-5 rounded-full bg-white/8 flex items-center justify-center flex-shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                    </span>
                    <span className="text-white/80">{b}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className={`p-8 lg:p-12 bg-white/[0.02] border-t lg:border-t-0 border-white/8 flex items-center ${i % 2 === 1 ? "lg:border-r lg:order-1" : "lg:border-l"}`}>
              {s.demo}
            </div>
          </motion.div>
        ))}
      </section>

      {/* NODE TYPES */}
      <section className="py-32 bg-white/[0.015] border-y border-white/5">
        <div className="container mx-auto px-6">
          <motion.div className="text-center mb-16" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-[0.2em] mb-4">7 node types</p>
            <h2 className="text-4xl font-black tracking-tight">The building blocks of<br /><span className="silver-text">every automation.</span></h2>
          </motion.div>
          <motion.div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5" variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-60px" }}>
            {nodeTypes.map((n, i) => (
              <motion.div key={n.name} variants={fadeUp} transition={{ duration: 0.5, delay: i * 0.05 }}
                whileHover={{ y: -3, transition: { duration: 0.15 } }}
                className={`p-5 rounded-2xl border ${n.color} flex flex-col gap-3`}
              >
                <div className="flex items-center gap-3">
                  {n.icon}
                  <div>
                    <p className="font-semibold text-sm">{n.name}</p>
                    <p className="font-mono text-xs opacity-50 mt-0.5">{n.type}</p>
                  </div>
                </div>
                <p className="text-xs leading-relaxed opacity-60">{n.desc}</p>
              </motion.div>
            ))}
            {/* +more card */}
            <motion.div variants={fadeUp} transition={{ duration: 0.5, delay: 0.35 }}
              className="p-5 rounded-2xl border border-dashed border-white/10 flex flex-col items-center justify-center gap-3 text-center text-muted-foreground"
            >
              <span className="text-3xl font-black text-white/10">+</span>
              <p className="text-sm">More coming soon</p>
              <p className="text-xs">Built custom via the engine API</p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* EXTRAS GRID */}
      <section className="py-32 container mx-auto px-6">
        <motion.div className="text-center mb-16" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} transition={{ duration: 0.6 }}>
          <h2 className="text-4xl font-black tracking-tight">And much more.</h2>
        </motion.div>
        <motion.div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6" variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true }}>
          {extras.map((e, i) => (
            <motion.div key={e.title} variants={fadeUp} transition={{ duration: 0.5, delay: i * 0.04 }}
              className="p-6 rounded-2xl border border-white/8 bg-card hover:border-white/18 transition-colors"
            >
              <div className="w-9 h-9 rounded-lg bg-white/8 flex items-center justify-center text-white/50 mb-4">{e.icon}</div>
              <h3 className="font-bold text-sm mb-2">{e.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{e.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* CTA */}
      <section className="py-20 border-t border-white/5">
        <div className="container mx-auto px-6 text-center">
          <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <motion.h2 variants={fadeUp} transition={{ duration: 0.6 }} className="text-4xl font-black tracking-tight mb-6">
              Ready to automate?<br /><span className="silver-text">Start for free today.</span>
            </motion.h2>
            <motion.div variants={fadeUp} transition={{ duration: 0.5, delay: 0.1 }}>
              <Link href="/register"><Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 silver-glow font-bold h-14 px-12 text-base">Get started free <ArrowRight className="ml-2 w-5 h-5" /></Button></Link>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
