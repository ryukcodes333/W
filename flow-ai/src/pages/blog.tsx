import { Link } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Clock, User } from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: { opacity: 1, y: 0 }
};
const stagger = {
  visible: { transition: { staggerChildren: 0.08 } }
};

const posts = [
  {
    slug: "introducing-flowai",
    tag: "Product",
    tagColor: "text-white/70 bg-white/8 border-white/10",
    title: "Introducing FlowAI — Describe Your Automation, Watch It Build Itself",
    excerpt: "We built FlowAI because we were tired of Zapier's no-code drag-and-drop hell and Make's complex pricing. You should be able to automate anything by just describing it.",
    author: "The FlowAI Team",
    date: "Jul 13, 2026",
    readTime: "5 min read",
    featured: true,
  },
  {
    slug: "how-ai-generation-works",
    tag: "Engineering",
    tagColor: "text-violet-400 bg-violet-400/8 border-violet-400/20",
    title: "How the AI Workflow Generator Works Under the Hood",
    excerpt: "We send your prompt to Gemini 2.0 Flash with a structured system prompt constraining the output to valid node types. Here's exactly how the JSON schema validation and graph reconstruction works.",
    author: "Engineering",
    date: "Jul 10, 2026",
    readTime: "8 min read",
    featured: false,
  },
  {
    slug: "7-automations-every-developer-should-build",
    tag: "Tutorial",
    tagColor: "text-green-400 bg-green-400/8 border-green-400/20",
    title: "7 Automations Every Developer Should Build This Year",
    excerpt: "From GitHub PR notifications to daily metric reports — here are the most useful developer automations you can build with FlowAI in under 5 minutes each.",
    author: "The FlowAI Team",
    date: "Jul 7, 2026",
    readTime: "6 min read",
    featured: false,
  },
  {
    slug: "webhook-triggers-deep-dive",
    tag: "Tutorial",
    tagColor: "text-green-400 bg-green-400/8 border-green-400/20",
    title: "Webhook Triggers: A Deep Dive Into Receiving and Processing Events",
    excerpt: "Webhooks are the backbone of event-driven automation. This guide covers how FlowAI's webhook trigger node processes incoming requests and passes the payload to your workflow.",
    author: "Engineering",
    date: "Jul 3, 2026",
    readTime: "7 min read",
    featured: false,
  },
  {
    slug: "building-discord-bot-no-code",
    tag: "Tutorial",
    tagColor: "text-green-400 bg-green-400/8 border-green-400/20",
    title: "Building a Discord Notification Bot Without Writing a Single Line of Code",
    excerpt: "Integrate GitHub, Stripe, or any webhook source with your Discord server in 60 seconds using FlowAI's AI generator and Discord action node.",
    author: "The FlowAI Team",
    date: "Jun 28, 2026",
    readTime: "4 min read",
    featured: false,
  },
  {
    slug: "open-source-core",
    tag: "Product",
    tagColor: "text-white/70 bg-white/8 border-white/10",
    title: "Why We Open-Sourced the FlowAI Core Engine",
    excerpt: "We believe automation infrastructure should be transparent and auditable. Here's our thinking behind open-sourcing the execution engine and what it means for the community.",
    author: "The FlowAI Team",
    date: "Jun 22, 2026",
    readTime: "4 min read",
    featured: false,
  },
];

export default function Blog() {
  const [featured, ...rest] = posts;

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

      {/* HEADER */}
      <section className="pt-40 pb-16 container mx-auto px-6">
        <motion.div variants={stagger} initial="hidden" animate="visible" className="max-w-3xl">
          <motion.p variants={fadeUp} transition={{ duration: 0.5 }} className="text-xs font-semibold text-muted-foreground uppercase tracking-[0.2em] mb-4">Blog</motion.p>
          <motion.h1 variants={fadeUp} transition={{ duration: 0.6, delay: 0.05 }} className="text-5xl font-black tracking-tight mb-4">
            Stories, tutorials,<br /><span className="silver-text">and engineering notes.</span>
          </motion.h1>
          <motion.p variants={fadeUp} transition={{ duration: 0.5, delay: 0.1 }} className="text-muted-foreground text-lg">
            From the team building FlowAI — product updates, deep dives, and automation ideas.
          </motion.p>
        </motion.div>
      </section>

      {/* FEATURED POST */}
      <section className="pb-12 container mx-auto px-6">
        <motion.div
          className="rounded-3xl border border-white/10 bg-card overflow-hidden grid lg:grid-cols-2 group hover:border-white/20 transition-colors"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="p-10 lg:p-14 flex flex-col justify-between">
            <div>
              <span className={`inline-flex items-center px-3 py-1 rounded-full border text-xs font-semibold mb-6 ${featured.tagColor}`}>
                {featured.tag}
              </span>
              <h2 className="text-3xl font-black tracking-tight mb-4 leading-tight group-hover:silver-text transition-all">
                {featured.title}
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-8">{featured.excerpt}</p>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5" />{featured.author}</span>
                <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" />{featured.readTime}</span>
                <span>{featured.date}</span>
              </div>
              <Button variant="outline" className="border-white/10 hover:bg-white/5 group-hover:border-white/20">
                Read <ArrowRight className="ml-1.5 w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="bg-gradient-to-br from-white/4 to-white/[0.01] border-l border-white/8 hidden lg:flex items-center justify-center p-14">
            <div className="text-center space-y-4">
              <div className="w-20 h-20 rounded-2xl bg-white/8 flex items-center justify-center mx-auto silver-glow-sm">
                <div className="w-10 h-10 rounded" style={{ background: "linear-gradient(135deg, #c8c8d8 0%, #888898 100%)" }} />
              </div>
              <p className="text-sm font-bold tracking-widest text-white/60">FLOWAI</p>
              <p className="text-xs text-muted-foreground max-w-[180px]">AI-native workflow automation for developers</p>
            </div>
          </div>
        </motion.div>
      </section>

      {/* POST GRID */}
      <section className="pb-32 container mx-auto px-6">
        <div className="mb-8 flex items-center gap-3">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-[0.2em]">Recent posts</p>
          <div className="flex-1 h-px bg-white/8" />
        </div>
        <motion.div
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
        >
          {rest.map((post, i) => (
            <motion.article
              key={post.slug}
              variants={fadeUp}
              transition={{ duration: 0.5, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -4, transition: { duration: 0.15 } }}
              className="p-7 rounded-2xl border border-white/8 bg-card hover:border-white/18 transition-colors flex flex-col group"
            >
              <span className={`inline-flex self-start items-center px-3 py-1 rounded-full border text-xs font-semibold mb-5 ${post.tagColor}`}>
                {post.tag}
              </span>
              <h3 className="text-lg font-bold leading-snug mb-3 group-hover:text-white transition-colors flex-1">
                {post.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed mb-6 line-clamp-3">{post.excerpt}</p>
              <div className="flex items-center justify-between text-xs text-muted-foreground mt-auto pt-4 border-t border-white/5">
                <span className="flex items-center gap-1.5"><Clock className="w-3 h-3" />{post.readTime}</span>
                <span>{post.date}</span>
              </div>
            </motion.article>
          ))}
        </motion.div>
      </section>

      {/* NEWSLETTER */}
      <section className="py-24 border-t border-white/5 bg-white/[0.015]">
        <div className="container mx-auto px-6 max-w-xl text-center">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <h2 className="text-3xl font-black tracking-tight mb-3">Stay in the loop.</h2>
            <p className="text-muted-foreground mb-8">New posts, tutorials, and release notes — straight to your inbox. No spam.</p>
            <div className="flex gap-3">
              <input
                type="email"
                placeholder="you@example.com"
                className="flex-1 h-12 px-4 rounded-xl bg-card border border-white/10 text-sm placeholder:text-muted-foreground focus:outline-none focus:border-white/25 transition-colors"
              />
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90 h-12 px-6 font-semibold silver-glow-sm">
                Subscribe
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
