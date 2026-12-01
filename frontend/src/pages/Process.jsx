import { useEffect, useRef, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ShieldCheck, Clock, IndianRupee, FileSignature } from "lucide-react";
import { Reveal, SectionHead, SpotlightCard, SplitLines } from "../components/fx";
import SeoHead from "../components/SeoHead";
import { PROCESS, ENGAGEMENT_MODELS } from "../data/content";

/* Animated, scrubbable process timeline (shared five stations) */
const JourneyTimeline = () => {
  const [idx, setIdx] = useState(0);
  const [pct, setPct] = useState(0);
  const trackRef = useRef(null);
  const dragging = useRef(false);
  const step = PROCESS[idx];

  const setFromClientX = useCallback((clientX) => {
    const rect = trackRef.current.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    setPct(p);
    setIdx(Math.round(p * (PROCESS.length - 1)));
  }, []);

  useEffect(() => {
    const move = (e) => dragging.current && setFromClientX(e.clientX);
    const up = () => (dragging.current = false);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, [setFromClientX]);

  return (
    <div data-testid="process-page-timeline">
      <div
        ref={trackRef}
        className="relative cursor-grab select-none active:cursor-grabbing"
        data-testid="process-track"
        onPointerDown={(e) => { dragging.current = true; setFromClientX(e.clientX); }}
      >
        <div className="relative h-1 rounded-full bg-border">
          <motion.div className="absolute inset-y-0 left-0 rounded-full bg-peri" style={{ width: `${pct * 100}%` }} />
        </div>
        <div className="relative h-10">
          <motion.div
            className="absolute -top-[22px] flex h-11 w-11 -translate-x-1/2 items-center justify-center rounded-full border border-peri bg-surface shadow-[0_0_24px_rgba(120,112,255,0.5)]"
            style={{ left: `${pct * 100}%` }}
            data-testid="process-knob"
          >
            <span className="h-3 w-3 rounded-full bg-peri" />
          </motion.div>
          {PROCESS.map((s, i) => (
            <button
              key={s.id}
              data-testid={`process-step-${s.id}`}
              onClick={() => { setIdx(i); setPct(i / (PROCESS.length - 1)); }}
              aria-label={`Go to ${s.title}`}
              className="absolute -top-1 h-3 w-3 -translate-x-1/2"
              style={{ left: `${(i / (PROCESS.length - 1)) * 100}%` }}
            >
              <span className={`block h-full w-full rounded-full transition-all ${i <= idx ? "scale-125 bg-peri" : "bg-border"}`} />
              <span className="label-mono absolute left-1/2 top-4 -translate-x-1/2 whitespace-nowrap text-[9px] text-muted-foreground">{s.step}</span>
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step.id}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="mt-10 grid gap-6 rounded-3xl border border-border bg-card p-8 sm:p-10 lg:grid-cols-[1fr_1.4fr]"
          data-testid="process-step-content"
        >
          <div>
            <span className="font-display text-6xl font-extrabold text-peri/30">{step.step}</span>
            <h3 className="mt-2 font-display text-3xl font-extrabold tracking-tightest">{step.title}</h3>
            <p className="label-mono mt-2 text-[10px] text-peri">{step.river}</p>
          </div>
          <div>
            <p className="leading-relaxed text-muted-foreground">{step.desc}</p>
            <ul className="mt-5 space-y-2">
              {step.out.map((o) => (
                <li key={o} className="flex items-center gap-2.5 text-sm">
                  <span className="h-1.5 w-1.5 rotate-45 bg-peri" /> {o}
                </li>
              ))}
            </ul>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

const PROMISES = [
  { icon: FileSignature, title: "NDA & IP, in writing", body: "We're happy to sign an NDA before you share anything sensitive. On full payment, the deliverables — code, designs, documentation — are 100% yours. Confidential information is used only for your project, never disclosed." },
  { icon: ShieldCheck, title: "Security by default", body: "Least-privilege access, secrets in vaults (never in code), HTTPS everywhere, and a security checklist on every build. Security audits and hardening are available as a service anytime." },
  { icon: Clock, title: "24-hour response promise", body: "Every enquiry gets a human reply within 24 hours — usually much faster. Support clients with an active agreement get the response times written into their SLA." },
  { icon: IndianRupee, title: "Transparent, flat pricing", body: "You see the number before we start, and it doesn't move mid-project unless the scope changes by mutual agreement. Quotes in INR or USD. The first consultation is always free." },
];

const Process = () => (
  <main id="top" className="mx-auto max-w-7xl px-5 pb-24 pt-32 lg:px-8" data-testid="process-page">
    <SeoHead
      title="MVP Development Process & Engagement Models — Netran"
      description="How Netran runs software projects from discovery and UI design to weekly MVP builds, production launch, and ongoing support."
      path="/process"
      jsonLd={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://netran.in/" },
          { "@type": "ListItem", position: 2, name: "Process", item: "https://netran.in/process" },
        ],
      }}
    />
    <SectionHead
      as="h1"
      eyebrow="process & engagement"
      lines={["How a project runs,", "start to support."]}
      desc="No mystery, no sliding-scale pricing, no vanishing acts. Here's exactly how we work, how we charge, and what we promise — before you ever sign anything."
    />

    {/* timeline */}
    <section className="mt-14">
      <Reveal><p className="eyebrow">the five stations</p></Reveal>
      <div className="mt-6"><JourneyTimeline /></div>
    </section>

    {/* engagement models */}
    <section id="models" className="mt-24 scroll-mt-28" data-testid="engagement-models">
      <SectionHead eyebrow="engagement models" lines={["Three ways to work together."]} />
      <div className="mt-12 grid gap-5 lg:grid-cols-3">
        {ENGAGEMENT_MODELS.map((m, i) => (
          <Reveal key={m.title} delay={i * 0.07}>
            <SpotlightCard className="flex h-full flex-col p-7" testid={`engagement-${m.title.toLowerCase().replace(/\s/g, "-")}`}>
              <span className="label-mono text-peri">0{i + 1}</span>
              <h3 className="mt-3 font-display text-2xl font-extrabold tracking-tightest">{m.title}</h3>
              <p className="mt-1 text-sm font-medium text-muted-foreground">best for: {m.best}</p>
              <p className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground">{m.how}</p>
              <p className="label-mono mt-6 border-t border-border pt-4 text-[10px] text-foreground/80">{m.price}</p>
            </SpotlightCard>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-8">
        <div className="rounded-2xl border border-border bg-surface p-6" data-testid="pricing-note">
          <p className="label-mono text-[10px] text-peri">pricing approach</p>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Every project starts with a free consultation, then a written flat quote. The number you approve is the number you pay — scope changes are agreed in writing before any extra cost. No hourly surprise invoices, no "it depends" budgets.
          </p>
        </div>
      </Reveal>
    </section>

    {/* promises */}
    <section id="promises" className="mt-24 scroll-mt-28" data-testid="promises-section">
      <SectionHead eyebrow="our promises" lines={["What you can hold us to."]} />
      <div className="mt-12 grid gap-5 sm:grid-cols-2">
        {PROMISES.map((p, i) => (
          <Reveal key={p.title} delay={i * 0.06}>
            <div className="card-surface flex h-full flex-col gap-3 p-7" data-testid={`promise-${i}`}>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-peri/15 text-peri"><p.icon size={19} /></span>
              <h3 className="font-display text-xl font-bold tracking-tight">{p.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{p.body}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>

    {/* cta */}
    <div id="bottom" className="mt-24 rounded-3xl border border-border bg-surface p-10 text-center sm:p-16" data-testid="process-cta">
      <SplitLines lines={["Ready to pick a line?"]} className="font-display text-3xl font-extrabold tracking-tightest sm:text-4xl" />
      <Reveal delay={0.12}>
        <p className="mx-auto mt-4 max-w-md text-sm text-muted-foreground">The first call is free and the reply comes within 24 hours. Bring the idea — we'll map the route.</p>
        <Link to="/contact" data-testid="process-cta-quote" className="btn-primary mt-7 inline-flex px-7 py-3.5 text-sm">Get a quote <ArrowRight size={14} /></Link>
      </Reveal>
    </div>
  </main>
);

export default Process;
