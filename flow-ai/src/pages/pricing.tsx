import { Link } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2, X } from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: { opacity: 1, y: 0 }
};

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } }
};

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    desc: "For personal projects and exploration.",
    cta: "Start for free",
    href: "/register",
    highlighted: false,
    features: [
      { text: "Unlimited workflows", included: true },
      { text: "500 executions / month", included: true },
      { text: "7 node types", included: true },
      { text: "Execution logs (7-day retention)", included: true },
      { text: "REST API access", included: true },
      { text: "AI generation (stub mode)", included: true },
      { text: "Priority support", included: false },
      { text: "AI generation (Gemini powered)", included: false },
      { text: "Team members", included: false },
      { text: "Custom node types", included: false },
    ],
  },
  {
    name: "Pro",
    price: "$19",
    period: "per month",
    desc: "For developers and small teams building real automations.",
    cta: "Start Pro trial",
    href: "/register",
    highlighted: true,
    badge: "Most popular",
    features: [
      { text: "Unlimited workflows", included: true },
      { text: "25,000 executions / month", included: true },
      { text: "7 node types", included: true },
      { text: "Execution logs (90-day retention)", included: true },
      { text: "REST API access", included: true },
      { text: "AI generation (Gemini 2.0 Flash)", included: true },
      { text: "Priority email support", included: true },
      { text: "Webhook triggers (always-on)", included: true },
      { text: "Team members (up to 3)", included: false },
      { text: "Custom node types", included: false },
    ],
  },
  {
    name: "Team",
    price: "$79",
    period: "per month",
    desc: "For engineering teams that rely on automation at scale.",
    cta: "Contact sales",
    href: "/register",
    highlighted: false,
    features: [
      { text: "Unlimited workflows", included: true },
      { text: "Unlimited executions", included: true },
      { text: "All 7+ node types", included: true },
      { text: "Execution logs (1-year retention)", included: true },
      { text: "Full REST API + webhooks API", included: true },
      { text: "AI generation (Gemini 2.0 Flash)", included: true },
      { text: "Dedicated support channel", included: true },
      { text: "Always-on webhook triggers", included: true },
      { text: "Up to 10 team members", included: true },
      { text: "Custom node types (bring your own)", included: true },
    ],
  },
];

const faqs = [
  { q: "What counts as an execution?", a: "One execution is one run of a complete workflow — from the trigger node to the final action. Each node within that run does not count separately." },
  { q: "Do I need a credit card to start?", a: "No. The Free plan requires no credit card. You can upgrade at any time from your dashboard." },
  { q: "Can I use my own Gemini API key?", a: "Yes. Set GEMINI_API_KEY in your environment secrets and FlowAI will use it instead of the shared quota. This bypasses all AI generation limits." },
  { q: "What happens when I hit the execution limit?", a: "Workflows continue to exist and can be edited, but new runs are queued until the next billing cycle. Upgrade at any time to restore capacity immediately." },
  { q: "Is there a free trial for Pro?", a: "Yes — 14-day free trial, no credit card required. Full Pro features from day one." },
  { q: "Can I cancel at any time?", a: "Absolutely. Cancel from your account settings. You keep access until the end of your billing period." },
];

export default function Pricing() {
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
      <section className="pt-40 pb-20 container mx-auto px-6 text-center">
        <motion.div variants={stagger} initial="hidden" animate="visible">
          <motion.p variants={fadeUp} transition={{ duration: 0.5 }} className="text-xs font-semibold text-muted-foreground uppercase tracking-[0.2em] mb-4">Pricing</motion.p>
          <motion.h1 variants={fadeUp} transition={{ duration: 0.6, delay: 0.05 }} className="text-5xl lg:text-6xl font-black tracking-tight mb-5">
            Simple pricing.<br /><span className="silver-text">No surprises.</span>
          </motion.h1>
          <motion.p variants={fadeUp} transition={{ duration: 0.5, delay: 0.1 }} className="text-muted-foreground text-lg max-w-xl mx-auto">
            Start free and scale as your automations grow. Every plan includes the full feature set.
          </motion.p>
        </motion.div>
      </section>

      {/* PLANS */}
      <section className="pb-24 container mx-auto px-6">
        <motion.div
          className="grid lg:grid-cols-3 gap-6 max-w-5xl mx-auto"
          variants={stagger}
          initial="hidden"
          animate="visible"
        >
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              variants={fadeUp}
              transition={{ duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className={`relative rounded-3xl border p-8 flex flex-col ${
                plan.highlighted
                  ? "border-white/25 bg-white/6 silver-glow"
                  : "border-white/8 bg-card"
              }`}
            >
              {plan.badge && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-primary text-primary-foreground text-xs font-bold tracking-wide">
                  {plan.badge}
                </div>
              )}

              <div className="mb-6">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground mb-2">{plan.name}</p>
                <div className="flex items-end gap-2 mb-2">
                  <span className="text-5xl font-black silver-text">{plan.price}</span>
                  <span className="text-muted-foreground mb-1.5">/ {plan.period}</span>
                </div>
                <p className="text-sm text-muted-foreground">{plan.desc}</p>
              </div>

              <Link href={plan.href} className="block mb-8">
                <Button
                  className={`w-full h-12 font-semibold ${
                    plan.highlighted
                      ? "bg-primary text-primary-foreground hover:bg-primary/90 silver-glow"
                      : "bg-white/8 hover:bg-white/12 text-white border border-white/10"
                  }`}
                >
                  {plan.cta}
                </Button>
              </Link>

              <ul className="space-y-3 flex-1">
                {plan.features.map(f => (
                  <li key={f.text} className="flex items-start gap-3 text-sm">
                    {f.included
                      ? <CheckCircle2 className="w-4 h-4 text-white/70 flex-shrink-0 mt-0.5" />
                      : <X className="w-4 h-4 text-white/20 flex-shrink-0 mt-0.5" />
                    }
                    <span className={f.included ? "text-white/80" : "text-muted-foreground/50 line-through"}>{f.text}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* COMPARISON NOTE */}
      <section className="py-16 border-y border-white/5 bg-white/[0.015]">
        <div className="container mx-auto px-6 max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.6 }}
          >
            <h2 className="text-2xl font-black mb-4">All plans include</h2>
            <div className="grid sm:grid-cols-3 gap-4 mt-8">
              {[
                { label: "Full REST API", sub: "Every feature accessible via API" },
                { label: "No vendor lock-in", sub: "Export all workflows as JSON" },
                { label: "Self-host friendly", sub: "Open core — deploy anywhere" },
              ].map(item => (
                <div key={item.label} className="p-5 rounded-xl border border-white/8 bg-card text-center">
                  <CheckCircle2 className="w-5 h-5 text-white/60 mx-auto mb-2" />
                  <p className="font-semibold text-sm mb-1">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.sub}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-32 container mx-auto px-6 max-w-3xl">
        <motion.div
          className="text-center mb-14"
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.6 }}
        >
          <h2 className="text-4xl font-black tracking-tight">Frequently asked<br /><span className="silver-text">questions.</span></h2>
        </motion.div>
        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <motion.div
              key={faq.q}
              className="p-6 rounded-2xl border border-white/8 bg-card hover:border-white/16 transition-colors"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
            >
              <p className="font-semibold mb-2">Q. {faq.q}</p>
              <p className="text-sm text-muted-foreground leading-relaxed">{faq.a}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 border-t border-white/5 container mx-auto px-6 text-center">
        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}>
          <h2 className="text-4xl font-black tracking-tight mb-6">Start free today.<br /><span className="silver-text">No card required.</span></h2>
          <Link href="/register">
            <Button size="lg" className="h-14 px-12 bg-primary text-primary-foreground hover:bg-primary/90 silver-glow font-bold text-base">
              Get started <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
        </motion.div>
      </section>
    </div>
  );
}
