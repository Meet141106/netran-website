import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ArrowRight, Clock, Package, Cpu } from "lucide-react";
import { Reveal, SectionHead, SpotlightCard, SplitLines } from "../components/fx";
import SeoHead from "../components/SeoHead";
import { SERVICES } from "../data/content";
import { CORE_SERVICES } from "./ServiceDetail";

const ServiceRow = ({ s, i }) => {
  const [open, setOpen] = useState(i < 2);
  return (
    <Reveal delay={Math.min(i * 0.03, 0.25)} id={s.slug} className="scroll-mt-28">
      <div className={`overflow-hidden rounded-2xl border transition-colors duration-300 ${open ? "border-peri/50 bg-card" : "border-border bg-card/60 hover:border-peri/40"}`} data-testid={`service-row-${s.slug}`}>
        <button
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          data-testid={`service-toggle-${s.slug}`}
          className="flex w-full items-center justify-between gap-4 p-6 text-left sm:p-7"
        >
          <div className="flex items-center gap-5">
            <span className="label-mono hidden text-muted-foreground/60 sm:block">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <h2 className="font-display text-xl font-bold tracking-tight sm:text-2xl">{s.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{s.blurb}</p>
            </div>
          </div>
          <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.3 }} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground">
            <ChevronDown size={15} />
          </motion.span>
        </button>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="grid gap-6 border-t border-border p-6 sm:p-7 lg:grid-cols-3">
                <div>
                  <p className="label-mono flex items-center gap-2 text-[10px] text-peri"><Package size={12} /> deliverables</p>
                  <ul className="mt-3 space-y-2">
                    {s.deliverables.map((d) => <li key={d} className="flex items-start gap-2 text-sm text-foreground/90"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-peri" />{d}</li>)}
                  </ul>
                </div>
                <div>
                  <p className="label-mono flex items-center gap-2 text-[10px] text-peri"><Cpu size={12} /> tech we use</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {s.tech.map((t) => <span key={t} className="label-mono rounded-md border border-border px-2 py-1 text-[9px] text-muted-foreground">{t}</span>)}
                  </div>
                  <p className="label-mono mt-4 flex items-center gap-2 text-[10px] text-muted-foreground"><Clock size={12} /> typical timeline: {s.timeline}</p>
                </div>
                <div className="flex flex-col justify-between gap-4 rounded-xl bg-surface p-5">
                  <p className="text-sm leading-relaxed text-muted-foreground">Outcome first: we scope to the result you need, then quote flat. Every engagement starts with a free call.</p>
                  <Link to="/contact" data-testid={`service-cta-${s.slug}`} className="btn-primary inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs">
                    Scope this with Meet <ArrowRight size={12} />
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Reveal>
  );
};

const Services = () => (
  <main id="top" className="mx-auto max-w-7xl px-5 pb-24 pt-32 lg:px-8" data-testid="services-page">
    <SeoHead
      title="Web, Mobile & AI Software Development Services — Netran"
      description="Custom software, React & Next.js web apps, Flutter mobile apps, SaaS platforms, and AI automation engineered in Mumbai, India."
      path="/services"
      jsonLd={[
        {
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Custom Software, Web, Mobile & AI Development",
          provider: { "@type": "Organization", name: "Netran", url: "https://netran.in/" },
          areaServed: ["Mumbai", "India", "Worldwide"],
          description: "Full-stack web applications, Flutter mobile apps, custom SaaS, and AI workflow automation.",
        },
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://netran.in/" },
            { "@type": "ListItem", position: 2, name: "Services", item: "https://netran.in/services" },
          ],
        },
      ]}
    />
    <SectionHead
      as="h1"
      eyebrow="work with us"
      lines={["A tech partner", "for everything."]}
      desc="Fourteen services under one roof — from a landing page to an LLM product to a security audit. Same hands, same standard, no outsourcing relay race."
    />

    <div className="mt-10 flex flex-wrap gap-2" aria-label="Core service pages">
      {CORE_SERVICES.map((cs) => (
        <Link
          key={cs.slug}
          to={`/services/${cs.slug}`}
          className="rounded-full border border-border bg-card px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:border-peri/60 hover:text-peri"
        >
          {cs.title} →
        </Link>
      ))}
    </div>

    <div className="mt-14 space-y-4">
      {SERVICES.map((s, i) => <ServiceRow key={s.slug} s={s} i={i} />)}
    </div>

    <Reveal className="mt-16">
      <Link to="/process" data-testid="services-process-link" className="group flex flex-col items-start justify-between gap-4 rounded-3xl border border-border bg-surface p-8 transition-colors hover:border-peri/50 sm:flex-row sm:items-center sm:p-10">
        <div>
          <p className="label-mono text-peri">process &amp; engagement</p>
          <p className="mt-2 max-w-xl font-display text-xl font-bold tracking-tight sm:text-2xl">See how a project runs — the five stations, three engagement models, pricing, NDA and security promises.</p>
        </div>
        <span className="btn-ghost px-5 py-3 text-sm">Process &amp; pricing <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" /></span>
      </Link>
    </Reveal>

    <div id="bottom" className="mt-24 rounded-3xl border border-border bg-surface p-10 text-center sm:p-16" data-testid="services-cta">
      <SplitLines lines={["Tell us what you're building."]} className="font-display text-3xl font-extrabold tracking-tightest sm:text-4xl" />
      <Reveal delay={0.12}>
        <Link to="/contact" data-testid="services-cta-quote" className="btn-primary mt-7 inline-flex px-7 py-3.5 text-sm">Get a quote <ArrowRight size={14} /></Link>
        <p className="label-mono mt-5 text-[10px] text-muted-foreground">free first consultation · replies within 24 hours</p>
      </Reveal>
    </div>
  </main>
);

export default Services;
