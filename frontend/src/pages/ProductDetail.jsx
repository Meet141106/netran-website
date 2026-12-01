import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Check, Monitor, Smartphone, Globe } from "lucide-react";
import { Reveal, Badge, SplitLines, TiltCard, SpotlightCard } from "../components/fx";
import SeoHead from "../components/SeoHead";
import { PRODUCTS } from "../data/content";
import { postWaitlist } from "../lib/api";

const PLATFORM_ICONS = { Web: Globe, "Android / iOS": Smartphone, Mobile: Smartphone };

/* ------- product visual preview ------- */
const MockUI = ({ p }) => (
  <div
    className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-border bg-deep shadow-xl"
    data-testid={`product-mock-${p.slug}`}
    aria-label={`${p.name} — ${p.imageLabel || "Concept preview"}`}
  >
    <img
      src={p.image}
      alt={`${p.name} — ${p.imageLabel || "Concept preview"}`}
      fetchPriority="high"
      decoding="async"
      className="h-full w-full object-cover"
    />
    <span className="label-mono absolute bottom-3 right-3 rounded-full border border-white/15 bg-ink/85 px-3 py-1 text-[10px] text-white/90 backdrop-blur-sm">
      {p.imageLabel || "Concept preview"}
    </span>
  </div>
);

const PRODUCT_SERVICE_LINKS = {
  careerverse: [
    { label: "AI Product Development", to: "/services/ai-product-development" },
    { label: "Startup MVP Development", to: "/services/mvp-development" },
  ],
  communica: [
    { label: "AI Product Development", to: "/services/ai-product-development" },
    { label: "Mobile App Development", to: "/services/mobile-app-development" },
  ],
  "operations-crm": [
    { label: "Custom Software Development", to: "/services/custom-software-development" },
    { label: "AI Workflow Automation", to: "/services/ai-workflow-automation" },
  ],
  shardfall: [
    { label: "Web App Development", to: "/services/web-development" },
    { label: "Startup MVP Development", to: "/services/mvp-development" },
  ],
};

/* ------- waitlist form (reused for coming-soon states) ------- */
const WaitlistForm = ({ p }) => {
  const [email, setEmail] = useState("");
  const [state, setState] = useState("idle");
  const join = async (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return toast.error("That email doesn't look right — one more try?");
    setState("loading");
    try {
      await postWaitlist({ email, product: p.name });
      setState("done");
      toast.success(`You're on the ${p.name} waitlist.`);
    } catch {
      setState("idle");
      toast.error("Couldn't join — try again in a minute.");
    }
  };
  if (state === "done")
    return (
      <div className="flex items-center gap-2 text-sm text-peri" data-testid={`detail-waitlist-success-${p.slug}`}>
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-peri/20"><Check size={12} /></span> On the list — see you at launch.
      </div>
    );
  return (
    <form onSubmit={join} className="flex w-full max-w-sm gap-2" data-testid={`detail-waitlist-form-${p.slug}`}>
      <input data-testid={`detail-waitlist-email-${p.slug}`} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" aria-label="Waitlist email" className="field flex-1 py-2.5 text-xs" />
      <button data-testid={`detail-waitlist-submit-${p.slug}`} disabled={state === "loading"} className="btn-primary px-4 py-2.5 text-xs">
        {state === "loading" ? <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : "Join waitlist"}
      </button>
    </form>
  );
};

const ProductDetail = () => {
  const { slug } = useParams();
  const p = PRODUCTS.find((x) => x.slug === slug);
  const idx = PRODUCTS.findIndex((x) => x.slug === slug);
  const next = PRODUCTS[(idx + 1) % PRODUCTS.length];
  const prev = PRODUCTS[(idx - 1 + PRODUCTS.length) % PRODUCTS.length];
  const [activePhase, setActivePhase] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
    setActivePhase(0);
  }, [slug]);

  if (!p)
    return (
      <main className="mx-auto max-w-7xl px-5 pb-24 pt-40 text-center lg:px-8" data-testid="product-not-found">
        <p className="font-display text-2xl font-extrabold">That product swam away.</p>
        <Link to="/products" className="btn-primary mt-6 inline-flex px-6 py-3 text-sm">Back to all products</Link>
      </main>
    );

  const accessAction = p.slug === "shardfall" || p.status === "Playground"
    ? (
      <Link to="/#playground" className="btn-primary inline-flex items-center gap-2 px-6 py-3 text-sm">
        Play in playground <ArrowRight size={14} />
      </Link>
    )
    : p.status === "Completed"
    ? (
      <a href={`mailto:${SITE.email}?subject=${encodeURIComponent(`Case Study: ${p.name}`)}`} data-testid={`detail-cta-${p.slug}`} className="btn-primary inline-flex items-center gap-2 px-6 py-3 text-sm">
        Request architecture overview <ArrowRight size={14} />
      </a>
    )
    : (
      <a href={`mailto:${SITE.email}?subject=${encodeURIComponent(`Project Inquiry: ${p.name}`)}`} data-testid={`detail-cta-${p.slug}`} className="btn-primary inline-flex items-center gap-2 px-6 py-3 text-sm">
        Request demo / collaboration <ArrowRight size={14} />
      </a>
    );

  return (
    <main id="top" className="mx-auto max-w-7xl px-5 pb-24 pt-28 lg:px-8" data-testid={`product-detail-${p.slug}`}>
      <SeoHead
        title={`${p.name} — ${p.kind} | Netran`}
        description={p.desc}
        path={`/products/${p.slug}`}
        image={p.image ? `https://netran.in${p.image}` : undefined}
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: p.name,
            applicationCategory: p.kind,
            operatingSystem: p.platforms.join(", "),
            description: p.desc,
            author: { "@type": "Organization", name: "Netran", url: "https://netran.in/" },
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "https://netran.in/" },
              { "@type": "ListItem", position: 2, name: "Products", item: "https://netran.in/products" },
              { "@type": "ListItem", position: 3, name: p.name, item: `https://netran.in/products/${p.slug}` },
            ],
          },
        ]}
      />
      <Reveal>
        <Link to="/products" data-testid="detail-back-link" className="label-mono inline-flex items-center gap-2 text-muted-foreground transition-colors hover:text-peri"><ArrowLeft size={12} /> all products</Link>
      </Reveal>

      {/* hero */}
      <section className="mt-8 grid items-center gap-10 lg:grid-cols-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge kind={p.status} testid={`detail-status-${p.slug}`}>{p.status}</Badge>
            <Badge dashed>{p.tag}</Badge>
          </div>
          <SplitLines
            lines={[p.name]}
            as="h1"
            className="mt-5 font-display text-6xl font-extrabold lowercase tracking-tightest sm:text-7xl"
            delay={0.05}
          />
          <Reveal delay={0.15}>
            <p className="mt-2 text-sm font-semibold text-peri">{p.kind}</p>
            <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">{p.desc}</p>
            <p className="mt-4 text-sm font-semibold text-foreground/85">{p.vibe}</p>
            <div className="mt-7">{accessAction}</div>
            <p className="label-mono mt-4 text-[10px] text-muted-foreground">
              {p.status === "Playground" ? "playable directly in your desktop or mobile browser" : p.status === "Completed" ? "production system • client data confidential" : "prototype / research build • verified implementation"}
            </p>
          </Reveal>
        </div>
        <Reveal delay={0.15}>
          <TiltCard max={5}>
            <MockUI p={p} />
          </TiltCard>
        </Reveal>
      </section>

      {/* features + platforms */}
      <section className="mt-20 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="eyebrow">features</p>
          <ul className="mt-6 space-y-3.5">
            {p.features.map((f, i) => (
              <Reveal key={f} delay={i * 0.05}>
                <li className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 text-sm" data-testid={`detail-feature-${i}`}>
                  <span className="mt-1 h-2 w-2 shrink-0 rotate-45 bg-peri" />{f}
                </li>
              </Reveal>
            ))}
          </ul>
        </div>
        <div className="space-y-5">
          <Reveal>
            <SpotlightCard className="p-6" testid="detail-platforms-card">
              <p className="label-mono text-peri">platforms</p>
              <ul className="mt-4 space-y-2.5">
                {p.platforms.map((pl) => {
                  const Icon = PLATFORM_ICONS[pl.split(" ")[0]] || Globe;
                  return (
                    <li key={pl} className="flex items-center gap-3 text-sm">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-peri/15 text-peri"><Icon size={14} /></span>{pl}
                    </li>
                  );
                })}
              </ul>
            </SpotlightCard>
          </Reveal>
          <Reveal delay={0.08}>
            <SpotlightCard className="p-6" testid="detail-tech-card">
              <p className="label-mono text-peri">built with</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {p.tech.map((t) => <span key={t} className="label-mono rounded-md border border-border px-2 py-1 text-[9px] text-muted-foreground">{t}</span>)}
              </div>
            </SpotlightCard>
          </Reveal>
        </div>
      </section>

      {/* roadmap */}
      <section className="mt-20" data-testid="detail-roadmap">
        <p className="eyebrow">roadmap</p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {p.roadmap.map((r, i) => (
            <button
              key={r.phase}
              data-testid={`detail-roadmap-${r.phase.toLowerCase()}`}
              onClick={() => setActivePhase(i)}
              className={`rounded-2xl border p-6 text-left transition-all duration-300 ${activePhase === i ? "border-peri/60 bg-card shadow-[0_0_30px_rgba(120,112,255,0.15)]" : "border-border bg-card/50 hover:border-peri/40"}`}
            >
              <span className="label-mono text-peri">{r.phase}</span>
              <motion.ul
                animate={{ height: activePhase === i ? "auto" : 40, opacity: activePhase === i ? 1 : 0.55 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="mt-3 overflow-hidden space-y-2"
              >
                {r.items.map((it) => <li key={it} className="flex items-start gap-2 text-sm text-muted-foreground"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-peri" />{it}</li>)}
              </motion.ul>
            </button>
          ))}
        </div>
        <p className="label-mono mt-4 text-[10px] text-muted-foreground">phases, not dates — we promise shipped software, not calendar fiction</p>
      </section>

      {/* capabilities & cta */}
      <section className="mt-16 rounded-3xl border border-border bg-surface p-7 sm:p-9">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="label-mono text-peri">build something similar</p>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
              Interested in the engineering architecture behind {p.name}? Explore the capabilities that power it or scope a custom build with Netran Studio.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {(PRODUCT_SERVICE_LINKS[p.slug] || []).map((sl) => (
                <Link key={sl.to} to={sl.to} className="btn-ghost px-4 py-2 text-xs">
                  {sl.label} <ArrowRight size={12} />
                </Link>
              ))}
            </div>
          </div>
          <Link to="/contact" className="btn-primary shrink-0 px-6 py-3 text-sm">
            Start a project <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      {/* prev/next */}
      <nav className="mt-20 grid gap-4 border-t border-border pt-10 sm:grid-cols-2" aria-label="More products">
        <Link to={`/products/${prev.slug}`} data-testid="detail-prev-product" className="card-surface group p-6 transition-colors hover:border-peri/50">
          <span className="label-mono flex items-center gap-2 text-[10px] text-muted-foreground"><ArrowLeft size={11} /> previous product</span>
          <p className="mt-2 font-display text-2xl font-extrabold lowercase tracking-tightest transition-colors group-hover:text-peri">{prev.name}</p>
        </Link>
        <Link to={`/products/${next.slug}`} data-testid="detail-next-product" className="card-surface group p-6 text-right transition-colors hover:border-peri/50">
          <span className="label-mono flex items-center justify-end gap-2 text-[10px] text-muted-foreground">next product <ArrowRight size={11} /></span>
          <p className="mt-2 font-display text-2xl font-extrabold lowercase tracking-tightest transition-colors group-hover:text-peri">{next.name}</p>
        </Link>
      </nav>
    </main>
  );
};

export default ProductDetail;
