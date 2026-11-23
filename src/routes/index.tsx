import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import type { ReactNode } from "react";
import HeroBackground from "@/components/hero-background";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "M Shahid — UI/UX Designer & Full-Stack Developer" },
      { name: "description", content: "Portfolio of M Shahid, a UI/UX designer and full-stack developer." },
      { property: "og:title", content: "M Shahid — UI/UX Designer & Full-Stack Developer" },
      { property: "og:description", content: "Futuristic web experiences, products and interfaces." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const nav = ["About", "Skills", "Projects", "Experience", "Testimonials", "Contact"];
const fade = { initial: { opacity: 0, y: 40 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-80px" }, transition: { duration: 0.7 } };

function Section({ id, title, kicker, children }: { id: string; title: string; kicker: string; children: ReactNode }) {
  return (
    <section id={id} className="mx-auto max-w-6xl px-5 py-24 md:py-32">
      <motion.div {...fade} className="mb-12">
        <p className="mb-3 text-sm uppercase tracking-[0.3em] text-primary">{kicker}</p>
        <h2 className="text-4xl font-bold md:text-5xl">{title}</h2>
      </motion.div>
      {children}
    </section>
  );
}

const Card = ({ children, i = 0, className = "" }: { children: ReactNode; i?: number; className?: string }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
    transition={{ duration: 0.6, delay: i * 0.08 }} whileHover={{ y: -6 }}
    className={`glass rounded-2xl p-6 transition-shadow hover:glow ${className}`}
  >{children}</motion.div>
);

function Index() {
  return (
    <div className="relative overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="grid-bg absolute inset-0" />
        <div className="absolute -left-40 top-0 h-[500px] w-[500px] rounded-full bg-primary/20 blur-[140px]" />
        <div className="absolute -right-40 top-1/2 h-[500px] w-[500px] rounded-full bg-secondary/20 blur-[140px]" />
      </div>

      <header className="fixed inset-x-0 top-4 z-50 mx-auto w-[calc(100%-2rem)] max-w-5xl">
        <nav className="glass flex items-center justify-between rounded-full px-5 py-3">
          <a href="#top" className="font-display text-lg font-bold text-gradient">MS.</a>
          <div className="hidden gap-6 text-sm text-muted-foreground md:flex">
            {nav.map((n) => <a key={n} href={`#${n.toLowerCase()}`} className="transition-colors hover:text-primary">{n}</a>)}
          </div>
          <a href="#contact" className="rounded-full bg-neon px-4 py-1.5 text-sm font-semibold text-primary-foreground">Hire me</a>
        </nav>
      </header>

      <section id="top" className="relative isolate mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-5 pt-24">
        <HeroBackground />
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass mb-6 w-fit rounded-full px-4 py-1.5 text-sm text-muted-foreground">
          <span className="mr-2 inline-block h-2 w-2 animate-pulse rounded-full bg-accent" />Available for new projects
        </motion.p>
        <motion.h1 initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="text-5xl font-bold leading-[1.05] sm:text-7xl md:text-8xl">
          I design and build <span className="text-gradient">digital experiences</span>
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.8 }} className="mt-6 max-w-xl text-lg text-muted-foreground">
          <span className="block font-display text-2xl font-semibold text-foreground">M Shahid</span>UI/UX Designer & Full-Stack Developer
        </motion.p>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-10 flex flex-wrap gap-4">
          <motion.a whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }} href="#projects" className="glow rounded-full bg-neon px-7 py-3 font-semibold text-primary-foreground">View My Work</motion.a>
          <motion.a whileHover={{ scale: 1.05 }} href="#contact" className="glass rounded-full px-7 py-3 font-semibold">Contact Me</motion.a>
        </motion.div>
      </section>

      <Section id="about" kicker="01 — About" title="Designer at heart, engineer by trade.">
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="md:col-span-2"><p className="text-lg leading-relaxed text-muted-foreground">I'm a UI/UX designer who also builds full-stack products. For over 6 years I've helped startups and brands turn ambitious ideas into polished, high-performing products — shaping the experience first, then shipping the code that makes it real. I love motion, systems thinking, and the details that make interfaces feel alive.</p></Card>
          <div className="grid gap-6">
            {[["6+", "Years experience"], ["40+", "Projects shipped"]].map(([n, l], i) => (
              <Card key={l} i={i}><p className="text-4xl font-bold text-gradient">{n}</p><p className="text-muted-foreground">{l}</p></Card>
            ))}
          </div>
        </div>
      </Section>

      <Section id="skills" kicker="02 — Skills" title="Tools of the trade.">
        <div className="grid gap-10 md:grid-cols-2">
          {([["Design", ["Figma", "Wireframing", "Prototyping", "User Research", "Design Systems"]], ["Development", ["React", "Next.js", "Tailwind CSS", "Node.js", "Supabase"]]] as const).map(([g, list]) => (
            <div key={g}>
              <h3 className="mb-5 text-2xl font-bold text-gradient">{g}</h3>
              <div className="grid grid-cols-2 gap-4">
                {list.map((s, i) => (
                  <Card key={s} i={i} className="text-center"><p className="font-display text-lg font-semibold">{s}</p>
                    <div className="mt-3 h-1 overflow-hidden rounded-full bg-muted"><motion.div initial={{ width: 0 }} whileInView={{ width: `${70 + ((i * 7) % 28)}%` }} viewport={{ once: true }} transition={{ duration: 1.2, delay: 0.2 }} className="h-full bg-neon" /></div>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section id="projects" kicker="03 — Projects" title="Selected work.">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[["Nebula Dashboard", "Analytics platform with real-time 3D visualizations."], ["Pulse Commerce", "Headless storefront serving 1M+ monthly users."], ["Orbit AI", "Conversational assistant for creative teams."], ["Flux Studio", "Generative design tool built on WebGL."], ["Halo Banking", "Mobile banking app redesign with a full design system."], ["Vista Travel", "Booking platform with research-led UX and Supabase backend."]].map(([t, d], i) => (
            <Card key={t} i={i} className="group overflow-hidden p-0">
              <div className="relative h-48 overflow-hidden bg-muted">
                <div className="absolute inset-0 bg-neon opacity-30 transition-all duration-700 group-hover:scale-110 group-hover:opacity-60" />
                <div className="grid-bg absolute inset-0" />
              </div>
              <div className="p-6">
                <h3 className="text-2xl font-bold">{t}</h3>
                <p className="mt-2 text-muted-foreground">{d}</p>
                <div className="mt-4 flex gap-2 text-xs">{["React", "WebGL"].map((x) => <span key={x} className="rounded-full border px-3 py-1 text-primary">{x}</span>)}</div>
                <div className="mt-6 flex gap-3 text-sm font-semibold">
                  <a href="#" className="rounded-full bg-neon px-4 py-2 text-primary-foreground transition-transform hover:scale-105">Case Study</a>
                  <a href="#" className="glass rounded-full px-4 py-2 transition-colors hover:text-primary">Live Demo</a>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </Section>

      <Section id="experience" kicker="04 — Experience" title="Where I've been.">
        <div className="relative space-y-6 border-l border-primary/30 pl-6 md:pl-10">
          {[["2023 — Now", "Lead Frontend Engineer", "Hyperion Labs"], ["2021 — 2023", "Senior Developer", "Quantum Studio"], ["2019 — 2021", "UI Engineer", "Neon Digital"]].map(([y, r, c], i) => (
            <Card key={r} i={i} className="relative">
              <span className="absolute -left-[31px] top-8 h-3 w-3 rounded-full bg-primary glow md:-left-[47px]" />
              <p className="text-sm text-primary">{y}</p>
              <h3 className="mt-1 text-xl font-bold">{r}</h3>
              <p className="text-muted-foreground">{c} — placeholder description of key achievements and impact.</p>
            </Card>
          ))}
        </div>
      </Section>

      <Section id="testimonials" kicker="05 — Testimonials" title="Kind words.">
        <div className="grid gap-6 md:grid-cols-3">
          {[["Sarah Chen", "CEO, Lumen"], ["Marcus Wright", "CTO, Vertex"], ["Priya Nair", "Design Lead, Arc"]].map(([n, r], i) => (
            <Card key={n} i={i}>
              <p className="text-4xl leading-none text-gradient">"</p>
              <p className="text-muted-foreground">M Shahid delivered beyond expectations — fast, thoughtful and incredibly detail-oriented. A true partner.</p>
              <div className="mt-6 flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-neon" />
                <div><p className="font-semibold">{n}</p><p className="text-sm text-muted-foreground">{r}</p></div>
              </div>
            </Card>
          ))}
        </div>
      </Section>

      <Section id="contact" kicker="06 — Contact" title="Let's build something great.">
        <Card className="mx-auto max-w-2xl">
          <form onSubmit={(e) => e.preventDefault()} className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <input placeholder="Name" className="rounded-xl border bg-input px-4 py-3 outline-none focus:border-primary" />
              <input type="email" placeholder="Email" className="rounded-xl border bg-input px-4 py-3 outline-none focus:border-primary" />
            </div>
            <textarea rows={5} placeholder="Tell me about your project" className="rounded-xl border bg-input px-4 py-3 outline-none focus:border-primary" />
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="glow rounded-xl bg-neon py-3 font-semibold text-primary-foreground">Send message</motion.button>
          </form>
        </Card>
        <motion.div {...fade} className="mt-10 flex flex-wrap justify-center gap-3">
          {["LinkedIn", "GitHub", "Behance", "Dribbble"].map((n) => (
            <motion.a key={n} href="#" whileHover={{ y: -4 }} className="glass rounded-full px-5 py-2 text-sm font-semibold transition-shadow hover:glow hover:text-primary">{n}</motion.a>
          ))}
        </motion.div>
      </Section>

      <footer className="border-t py-8 text-center text-sm text-muted-foreground">© 2026 M Shahid. Crafted with code & neon.</footer>
    </div>
  );
}
