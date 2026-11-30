import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Check, Monitor, Smartphone, Globe } from "lucide-react";
import { Reveal, Badge, SplitLines, TiltCard, SpotlightCard } from "../components/fx";
import { PRODUCTS } from "../data/content";
import { postWaitlist } from "../lib/api";

const PLATFORM_ICONS = { Web: Globe, "Android / iOS": Smartphone, Mobile: Smartphone };

/* ------- realistic UI mockup per product ------- */
const MockUI = ({ p }) => {
  const m = p.mock;
  if (m.game)
    return (
      <div className="relative h-72 overflow-hidden rounded-2xl border border-border bg-deep" data-testid={`product-mock-${p.slug}`} aria-label={`${p.name} gameplay mockup`}>
        <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="rv" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0E1220" /><stop offset="1" stopColor="#0B0F14" />
            </linearGradient>
          </defs>
          <rect width="320" height="240" fill="url(#rv)" />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M0 ${50 + i * 48} Q80 ${36 + i * 48} 160 ${50 + i * 48} T320 ${50 + i * 48}`} stroke="rgba(120,112,255,0.14)" fill="none" strokeWidth="1.5" />
          ))}
          <polygon points="80,40 90,58 70,58" fill="#7870FF" stroke="#fff" strokeWidth="1.5" />
          <polygon points="230,80 240,98 220,98" fill="#0B0F14" stroke="rgba(120,112,255,0.6)" strokeWidth="1.5" />
          <polygon points="150,130 160,148 140,148" fill="#7870FF" stroke="#fff" strokeWidth="1.5" />
          <polygon points="260,170 270,188 250,188" fill="#0B0F14" stroke="rgba(120,112,255,0.6)" strokeWidth="1.5" />
          <polygon points="120,206 200,206 186,222 134,222" fill="#7870FF" />
          <text x="16" y="26" fill="rgba(255,255,255,0.85)" fontFamily="monospace" fontSize="11" fontWeight="700">SCORE 120</text>
          <text x="246" y="26" fill="rgba(255,255,255,0.5)" fontFamily="monospace" fontSize="10">▲▲▲</text>
        </svg>
        <Badge kind={p.status} testid={`product-mock-badge-${p.slug}`}>{p.status}</Badge>
      </div>
    );

  if (m.dashboard)
    return (
      <div className="overflow-hidden rounded-2xl border border-border bg-deep p-4" data-testid={`product-mock-${p.slug}`} aria-label={`${p.name} dashboard mockup`}>
        <div className="flex items-center justify-between">
          <div className="flex gap-1.5"><span className="h-2 w-2 rounded-full bg-peri/70" /><span className="h-2 w-2 rounded-full bg-border" /><span className="h-2 w-2 rounded-full bg-border" /></div>
          <span className="label-mono text-[9px] text-muted-foreground">{m.title}</span>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3">
          {["Quotes sent", "Invoices paid", "Bookings"].map((l, i) => (
            <div key={l} className="rounded-xl bg-surface p-3">
              <p className="label-mono text-[8px] text-muted-foreground">{l}</p>
              <p className={`mt-1.5 font-display text-lg font-extrabold ${i === 1 ? "text-peri" : ""}`}>{["12", "9", "21"][i]}</p>
            </div>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-[1fr_2fr] gap-3">
          <div className="space-y-2 rounded-xl bg-surface p-3">
            {["Overview", "Quotes", "Invoices", "Clients"].map((n, i) => (
              <div key={n} className={`rounded-md px-2.5 py-1.5 text-[10px] font-semibold ${i === 0 ? "bg-peri/20 text-peri" : "text-muted-foreground"}`}>{n}</div>
            ))}
          </div>
          <div className="rounded-xl bg-surface p-3">
            <p className="label-mono text-[8px] text-muted-foreground">recent activity</p>
            {["Invoice #1042 marked paid", "Quote sent — Sharma Textiles", "New booking — Sat 4 PM", "Invoice #1041 sent"].map((a) => (
              <div key={a} className="mt-2 flex items-center gap-2 text-[10px] text-foreground/80">
                <span className="h-1.5 w-1.5 shrink-0 rotate-45 bg-peri" />{a}
              </div>
            ))}
          </div>
        </div>
      </div>
    );

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-deep p-4" data-testid={`product-mock-${p.slug}`} aria-label={`${p.name} workspace mockup`}>
      <div className="flex items-center justify-between">
        <div className="flex gap-1.5"><span className="h-2 w-2 rounded-full bg-peri/70" /><span className="h-2 w-2 rounded-full bg-border" /><span className="h-2 w-2 rounded-full bg-border" /></div>
        <span className="label-mono text-[9px] text-muted-foreground">{m.title}</span>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {m.columns.map((c) => (
          <div key={c.label} className="rounded-xl bg-surface p-3">
            <p className="label-mono text-[8px] text-peri">{c.label}</p>
            <p className="mt-2 whitespace-pre-line text-[10px] leading-relaxed text-foreground/80">{c.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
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

  const accessAction = p.status === "Coming soon"
    ? <WaitlistForm p={p} />
    : (
      <a href={`mailto:contact@netran.in?subject=Access to ${p.name}`} data-testid={`detail-cta-${p.slug}`} className="btn-primary inline-flex px-6 py-3 text-sm">
        {p.status === "Live" ? "Get access" : "Request invite"} <ArrowRight size={14} />
      </a>
    );

  return (
    <main id="top" className="mx-auto max-w-7xl px-5 pb-24 pt-28 lg:px-8" data-testid={`product-detail-${p.slug}`}>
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
              {p.status === "Coming soon" ? "no release date yet — waitlist gets the first slots" : "store / download links go live at launch"}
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
