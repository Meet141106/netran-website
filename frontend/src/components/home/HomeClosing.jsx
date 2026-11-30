import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import { Check, Copy, Plus, Clock, ShieldCheck, IndianRupee } from "lucide-react";
import { toast } from "sonner";
import { Reveal, SectionHead, Marquee, Magnetic, SplitLines } from "../fx";
import { TECH_STACK, JOURNAL_POSTS, SITE } from "../../data/content";
import { usePrefersReducedMotion } from "../../lib/hooks";

/* ---------- Tech marquee with velocity skew ---------- */
export const TechMarquee = () => {
  const wrapRef = useRef(null);
  const trackRef = useRef(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) return undefined;
    const skewTo = gsap.quickTo(trackRef.current, "skewX", { duration: 0.4, ease: "power2.out" });
    const st = ScrollTrigger.create({
      onUpdate: (self) => skewTo(gsap.utils.clamp(-8, 8, self.getVelocity() / -220)),
    });
    return () => st.kill();
  }, [reduced]);

  return (
    <section ref={wrapRef} className="overflow-hidden border-y border-border bg-surface/60 py-12" data-testid="tech-marquee">
      <p className="label-mono mb-6 px-5 text-center text-muted-foreground lg:px-8">tech we use — chosen per project, never for the logo wall</p>
      <Marquee slow>
        <div ref={trackRef} className="flex items-center">
          {TECH_STACK.map((t, i) => (
            <span key={t} className="mx-5 flex items-center gap-5 whitespace-nowrap font-display text-2xl font-extrabold tracking-tightest text-foreground/85 sm:text-3xl">
              {t}
              <span className={`h-2.5 w-2.5 rotate-45 ${i % 3 === 0 ? "bg-peri" : "bg-border"}`} />
            </span>
          ))}
        </div>
      </Marquee>
    </section>
  );
};

/* ---------- Trust area: your slot here + promises ---------- */
const SlotCard = () => (
  <div className="flex min-h-[210px] flex-col items-center justify-center rounded-2xl border border-dashed border-border p-8 text-center transition-colors duration-300 hover:border-peri/60" data-testid="trust-slot">
    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-peri/10 text-peri"><Plus size={18} /></span>
    <p className="mt-4 text-sm font-semibold">Your project could be here</p>
    <p className="mt-1 text-xs text-muted-foreground">We don't fake client logos. The next card is being earned.</p>
  </div>
);

export const TrustArea = () => (
  <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8 lg:py-32">
    <SectionHead
      eyebrow="trust, the honest way"
      lines={["No invented logos. No fake numbers."]}
      desc="We're early, and we say so. Here's what's true instead."
    />
    <div className="mt-12 grid gap-5 lg:grid-cols-3">
      {[
        { icon: Clock, title: "Replies within 24 hours", desc: "Every message gets a human answer in a day. Usually hours." },
        { icon: IndianRupee, title: "Free first consultation", desc: "Thirty minutes with Meet. No deck, no pitch, no obligation." },
        { icon: ShieldCheck, title: "Your IP stays yours", desc: "NDA on request, code handed over, nothing held hostage." },
      ].map((t, i) => (
        <Reveal key={t.title} delay={i * 0.07}>
          <div className="card-surface flex h-full flex-col gap-3 p-7" data-testid={`trust-promise-${i}`}>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-peri/15 text-peri"><t.icon size={19} /></span>
            <h3 className="font-display text-xl font-bold tracking-tight">{t.title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{t.desc}</p>
          </div>
        </Reveal>
      ))}
    </div>
    <div className="mt-5 grid gap-5 sm:grid-cols-2">
      <Reveal><SlotCard /></Reveal>
      <Reveal delay={0.08}><SlotCard /></Reveal>
    </div>
  </section>
);

/* ---------- Journal preview ---------- */
export const JournalPreview = () => (
  <section className="border-y border-border bg-surface/40">
    <div className="mx-auto max-w-7xl px-5 py-24 lg:px-8 lg:py-32">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHead eyebrow="journal" lines={["Notes from the water."]} />
        <Reveal><Link to="/journal" data-testid="journal-all-link" className="btn-ghost px-5 py-3 text-sm">All posts</Link></Reveal>
      </div>
      <div className="mt-12 grid gap-5 lg:grid-cols-3">
        {JOURNAL_POSTS.map((p, i) => (
          <Reveal key={p.slug} delay={i * 0.07}>
            <Link to={`/journal/${p.slug}`} className="card-surface group flex h-full cursor-pointer flex-col p-7 transition-all duration-300 hover:-translate-y-1 hover:border-peri/50" data-testid={`journal-preview-${p.slug}`}>
              <div className="flex items-center justify-between">
                <span className="label-mono text-peri">{p.category}</span>
                <span className="label-mono text-[9px] text-muted-foreground">{p.date}</span>
              </div>
              <h3 className="mt-4 font-display text-xl font-bold leading-snug tracking-tight transition-colors group-hover:text-peri">{p.title}</h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{p.excerpt}</p>
              <span className="label-mono mt-5 text-[10px] text-muted-foreground">{p.minutes} min read</span>
            </Link>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

/* ---------- Final CTA ---------- */
export const FinalCTA = () => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setCopied(true);
      toast.success(`${SITE.email} copied — talk soon.`);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      toast.error("Copy failed — it's " + SITE.email);
    }
  };

  return (
    <section id="summit" className="relative overflow-hidden" data-testid="final-cta">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[820px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigoelectric/20 blur-[140px]" />
      <div className="relative mx-auto max-w-7xl px-5 py-28 text-center lg:px-8 lg:py-40">
        <Reveal><p className="label-mono text-peri">the summit</p></Reveal>
        <SplitLines
          lines={["Let's build", "yours."]}
          className="mx-auto mt-6 font-display text-[clamp(3rem,10vw,7.5rem)] font-extrabold leading-[0.95] tracking-tightest"
          delay={0.1}
        />
        <Reveal delay={0.3}>
          <p className="mx-auto mt-6 max-w-md text-lg text-muted-foreground">From idea to shipped, fast. The first call is free and the reply comes within 24 hours.</p>
        </Reveal>
        <Reveal delay={0.4}>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Magnetic>
              <Link to="/contact" data-testid="final-cta-quote-btn" className="btn-primary px-8 py-4 text-base">Get a quote</Link>
            </Magnetic>
            <Magnetic>
              <button onClick={copy} data-testid="final-cta-copy-email-btn" className="btn-ghost px-6 py-4 text-base" data-cursor="copy">
                {copied ? <Check size={16} className="text-emerald-400" /> : <Copy size={16} />}
                {copied ? "Copied" : SITE.email}
              </button>
            </Magnetic>
          </div>
        </Reveal>
        <Reveal delay={0.5}>
          <p className="label-mono mt-12 text-[10px] text-muted-foreground">{SITE.handle} · {SITE.domain} · {SITE.location}</p>
        </Reveal>
      </div>
    </section>
  );
};
