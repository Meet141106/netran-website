import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import { ArrowUpRight, Layers, Rocket, Wrench } from "lucide-react";
import { Reveal, SplitLines, SectionHead, SpotlightCard, TiltCard, Badge, Marquee } from "../fx";
import { PRODUCTS, CASES, SERVICES, HONEST_METRICS, TECH_STACK } from "../../data/content";
import { usePrefersReducedMotion } from "../../lib/hooks";

/* ---------- Proof strip: honest metrics + tech marquee ---------- */
const Metric = ({ m, i }) => (
  <Reveal delay={i * 0.08} className="flex-1">
    <div data-testid={`metric-${i}`} className="flex flex-col gap-1 border-l border-border pl-5">
      <span className="font-display text-2xl font-extrabold tracking-tight text-peri sm:text-3xl">{m.value}</span>
      <span className="text-sm font-semibold">{m.label}</span>
      <span className="text-xs text-muted-foreground">{m.sub}</span>
    </div>
  </Reveal>
);

export const ProofStrip = () => (
  <section className="border-y border-border bg-surface/60">
    <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
      <div className="flex flex-col gap-8 md:flex-row md:items-start">
        {HONEST_METRICS.map((m, i) => <Metric key={m.label} m={m} i={i} />)}
      </div>
      <Marquee slow className="mt-10">
        {TECH_STACK.map((t) => (
          <span key={t} className="label-mono mx-6 whitespace-nowrap text-muted-foreground/70">
            {t} <span className="ml-6 text-peri/60">/</span>
          </span>
        ))}
      </Marquee>
    </div>
  </section>
);

/* ---------- The Fork: products vs client work ---------- */
const ForkCard = ({ to, icon: Icon, kicker, title, desc, cta, testid, big }) => (
  <Reveal className="h-full">
    <Link
      to={to}
      data-testid={testid}
      data-cursor="view"
      className="group relative flex h-full min-h-[320px] flex-col justify-between overflow-hidden rounded-3xl border border-border bg-card p-8 transition-all duration-500 hover:-translate-y-1 hover:border-peri/60 hover:shadow-[0_20px_60px_rgba(37,1,253,0.25)]"
    >
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rotate-12 bg-peri/10 blur-2xl transition-all duration-500 group-hover:bg-peri/20" />
      <div>
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-peri/15 text-peri"><Icon size={20} /></span>
        <p className="label-mono mt-6 text-muted-foreground">{kicker}</p>
        <h3 className={`mt-2 font-display font-extrabold tracking-tightest ${big ? "text-3xl sm:text-4xl" : "text-2xl sm:text-3xl"}`}>{title}</h3>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">{desc}</p>
      </div>
      <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-peri">
        {cta} <ArrowUpRight size={15} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </span>
    </Link>
  </Reveal>
);

export const WhatWeBuild = () => (
  <section id="fork" className="mx-auto max-w-7xl px-5 py-24 lg:px-8 lg:py-32">
    <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
      <SectionHead
        eyebrow="what we build"
        lines={["Two tracks. One standard."]}
        desc="Our own products, built and shipped the hard way. And client work, where the studio earns, learns and builds reputation."
      />
    </div>
    <div className="mt-12 grid gap-5 lg:grid-cols-2">
      <ForkCard
        to="/products"
        icon={Layers}
        kicker="arm one — our products"
        title="Apps, games & SaaS we ship ourselves"
        desc="CareerVerse, Communica, Shardfall. We build our own products and prototypes to stay close to real engineering trade-offs."
        cta="See the products"
        testid="fork-products-card"
        big
      />
      <ForkCard
        to="/services"
        icon={Rocket}
        kicker="arm two — work with us"
        title="Full-spectrum tech services"
        desc="Web, mobile, AI, cloud, games and more. From a 6-week MVP to a dedicated squad — you get the same hands that build our own stuff."
        cta="Explore services"
        testid="fork-services-card"
        big
      />
    </div>
  </section>
);

/* ---------- Featured products: horizontal scroll ---------- */
const MockUI = ({ p }) => (
  <div className="group/img relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-border bg-deep" data-testid={`home-product-visual-${p.slug}`}>
    <img
      src={p.image}
      alt={`${p.name} — ${p.imageLabel || "Concept preview"}`}
      loading="lazy"
      className="h-full w-full object-cover transition-transform duration-500 group-hover/img:scale-[1.02]"
    />
    <span className="label-mono absolute bottom-2.5 right-2.5 rounded-full border border-white/15 bg-ink/80 px-2.5 py-1 text-[9px] text-white/85 backdrop-blur-sm">
      {p.imageLabel || "Concept preview"}
    </span>
  </div>
);

export const ProductShowcase = () => {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) return undefined;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const track = trackRef.current;
      const dist = () => track.scrollWidth - window.innerWidth + 96;
      gsap.to(track, {
        x: () => -dist(),
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: () => `+=${dist()}`,
          scrub: 1,
          pin: true,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });
    });
    return () => mm.revert();
  }, [reduced]);

  return (
    <section id="products" ref={sectionRef} className="overflow-hidden border-y border-border bg-surface/40 py-20 lg:flex lg:min-h-screen lg:flex-col lg:justify-center lg:py-0" data-testid="product-showcase">
      <div className="mx-auto w-full max-w-7xl px-5 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHead
            eyebrow="our products"
            lines={["Engineered by us, built to last."]}
            desc="Real software products, systems, and experiments — with verified tech stacks and honest statuses."
          />
          <Reveal>
            <span className="label-mono flex items-center gap-2 text-muted-foreground" data-cursor="drag">
              <span className="lg:hidden">scroll →</span>
              <span className="hidden items-center gap-2 lg:flex">drag / scroll <ArrowUpRight size={13} className="-rotate-45" /></span>
            </span>
          </Reveal>
        </div>
      </div>
      <div
        ref={trackRef}
        className="mt-10 flex snap-x gap-5 overflow-x-auto px-5 pb-4 lg:mt-12 lg:overflow-visible lg:px-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:pb-0"
        data-testid="products-track"
      >
        {PRODUCTS.map((p, i) => (
          <div key={p.slug} className="w-[82vw] shrink-0 snap-center sm:w-[56vw] lg:w-[30rem] xl:w-[32rem]">
            <TiltCard testid={`product-card-${p.slug}`} className="h-full">
              <SpotlightCard testid={`product-card-${p.slug}`} className="flex h-full flex-col p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge kind={p.status}>{p.status}</Badge>
                      <Badge dashed>{p.tag}</Badge>
                    </div>
                    <h3 className="mt-3.5 font-display text-2xl font-extrabold lowercase tracking-tightest sm:text-3xl">{p.name}</h3>
                    <p className="mt-1 text-sm font-medium text-peri">{p.kind}</p>
                  </div>
                  <span className="label-mono shrink-0 text-muted-foreground/60">0{i + 1}</span>
                </div>
                <div className="mt-4"><MockUI p={p} /></div>
                <p className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground">{p.desc}</p>
                <p className="mt-3 text-xs font-semibold text-foreground/80">{p.vibe}</p>
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {p.tech.map((t) => <span key={t} className="label-mono rounded-md border border-border px-2 py-1 text-[9px] text-muted-foreground">{t}</span>)}
                </div>
              </SpotlightCard>
            </TiltCard>
          </div>
        ))}
        <Link to="/products" data-testid="showcase-all-products" className="group flex w-[60vw] shrink-0 snap-center items-center justify-center rounded-2xl border border-dashed border-border text-muted-foreground transition-colors hover:border-peri hover:text-peri sm:w-[44vw] lg:w-[22rem]">
          <span className="flex flex-col items-center gap-3 px-6 text-center text-sm font-semibold">
            <ArrowUpRight size={22} className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
            All products &amp; details
          </span>
        </Link>
      </div>
    </section>
  );
};

/* ---------- Services bento ---------- */
const BENTO = [
  { slug: "ai-automation", span: "lg:col-span-2 lg:row-span-1", icon: Wrench },
  { slug: "mvp-in-weeks", span: "", icon: Rocket },
  { slug: "web-development", span: "", icon: Layers },
  { slug: "ui-ux", span: "", icon: Wrench },
  { slug: "cloud-devops", span: "", icon: Wrench },
  { slug: "mobile-apps", span: "lg:col-span-2", icon: Layers },
];

export const ServicesBento = () => {
  const items = BENTO.map((b) => ({ ...b, svc: SERVICES.find((s) => s.slug === b.slug) }));
  return (
    <section id="services" className="mx-auto max-w-7xl px-5 py-24 lg:px-8 lg:py-32">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHead
          eyebrow="work with us"
          lines={["A tech partner for everything."]}
          desc="Fourteen services, one team, zero hand-offs to strangers. These are the favourites — there are fourteen in total."
        />
        <Reveal><Link to="/services" data-testid="bento-all-services" className="btn-ghost px-5 py-3 text-sm">All 14 services <ArrowUpRight size={14} /></Link></Reveal>
      </div>
      <div className="mt-12 grid auto-rows-[minmax(200px,auto)] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(({ svc, span, icon: Icon }, i) => (
          <Reveal key={svc.slug} delay={i * 0.05} className={`${span} h-full`}>
            <Link to={`/services#${svc.slug}`} data-testid={`bento-service-${svc.slug}`} className="block h-full">
              <SpotlightCard className="flex h-full flex-col justify-between p-6">
                <div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-peri/15 text-peri"><Icon size={18} /></span>
                  <h3 className="mt-4 font-display text-xl font-bold tracking-tight">{svc.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{svc.blurb}</p>
                </div>
                <p className="label-mono mt-5 text-[10px] text-muted-foreground">typically {svc.timeline}</p>
              </SpotlightCard>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
};

/* ---------- Case studies ---------- */
export const CaseStudies = () => (
  <section id="work" className="border-y border-border bg-surface/40">
    <div className="mx-auto max-w-7xl px-5 py-24 lg:px-8 lg:py-32">
      <SectionHead
        eyebrow="featured work"
        lines={["Proof over promises."]}
        desc="Real builds and verified projects showing how we engineer systems — challenge, approach, and tangible results."
      />
      <div className="mt-12 grid gap-5 lg:grid-cols-3">
        {CASES.map((c, i) => (
          <Reveal key={c.slug} delay={i * 0.08} className="h-full">
            <TiltCard testid={`case-card-${c.slug}`} className="h-full">
              <SpotlightCard className="flex h-full flex-col p-6 sm:p-7" testid={`case-card-${c.slug}`}>
                <div className="flex items-center justify-between">
                  <Badge dashed>{c.tag}</Badge>
                  <span className={`h-8 w-4 rotate-12 rounded-sm ${i === 1 ? "bg-indigoelectric/60" : "bg-peri/60"}`} />
                </div>
                <h3 className="mt-5 font-display text-2xl font-extrabold tracking-tight">{c.name}</h3>
                <p className="mt-1 text-sm font-medium text-peri">{c.kind}</p>
                <dl className="mt-4 space-y-3 text-sm">
                  <div><dt className="label-mono text-[9px] text-muted-foreground">challenge</dt><dd className="mt-1 leading-relaxed text-foreground/90">{c.challenge}</dd></div>
                  <div><dt className="label-mono text-[9px] text-muted-foreground">approach</dt><dd className="mt-1 leading-relaxed text-muted-foreground">{c.approach}</dd></div>
                  <div><dt className="label-mono text-[9px] text-muted-foreground">result</dt><dd className="mt-1 leading-relaxed text-muted-foreground">{c.result}</dd></div>
                </dl>
                <div className="mt-auto flex flex-wrap gap-1.5 pt-5">
                  {c.tech.map((t) => <span key={t} className="label-mono rounded-md border border-border px-2 py-1 text-[9px] text-muted-foreground">{t}</span>)}
                </div>
              </SpotlightCard>
            </TiltCard>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-10">
        <Link to="/work" data-testid="cases-all-link" className="group inline-flex items-center gap-2 text-sm font-semibold text-peri">
          Read the full case studies <ArrowUpRight size={14} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </Reveal>
    </div>
  </section>
);
