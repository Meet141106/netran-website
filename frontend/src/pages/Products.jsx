import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { ArrowRight, Check } from "lucide-react";
import { Reveal, SectionHead, Badge, TiltCard, SpotlightCard, SplitLines } from "../components/fx";
import { PRODUCTS } from "../data/content";
import { postWaitlist } from "../lib/api";

const FILTERS = ["All", "Live", "Beta", "Coming soon"];

const WaitlistInline = ({ p }) => {
  const [email, setEmail] = useState("");
  const [state, setState] = useState("idle");

  const join = async (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("That email doesn't look right — one more try?");
      return;
    }
    setState("loading");
    try {
      await postWaitlist({ email, product: p.name });
      setState("done");
      toast.success(`You're on the ${p.name} waitlist. We'll write the moment a slot opens.`);
    } catch {
      setState("idle");
      toast.error("Couldn't join the waitlist. Try again in a minute.");
    }
  };

  if (state === "done")
    return (
      <div className="flex items-center gap-2 text-sm text-peri" data-testid={`waitlist-success-${p.slug}`}>
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-peri/20"><Check size={12} /></span>
        On the list — see you at launch.
      </div>
    );

  return (
    <form onSubmit={join} className="flex gap-2" data-testid={`waitlist-form-${p.slug}`}>
      <input
        data-testid={`waitlist-email-${p.slug}`}
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
        aria-label={`Waitlist email for ${p.name}`}
        className="field flex-1 py-2.5 text-xs"
      />
      <button data-testid={`waitlist-submit-${p.slug}`} disabled={state === "loading"} className="btn-primary px-4 py-2.5 text-xs">
        {state === "loading" ? <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : "Join waitlist"}
      </button>
    </form>
  );
};

const Products = () => {
  const [filter, setFilter] = useState("All");
  const list = PRODUCTS.filter((p) => filter === "All" || p.status === filter);

  return (
    <main id="top" className="mx-auto max-w-7xl px-5 pb-24 pt-32 lg:px-8" data-testid="products-page">
      <SectionHead
        eyebrow="our products"
        lines={["Apps, games & SaaS,", "shipped by us."]}
        desc="Netran builds its own products — and labels them honestly. Status badges tell the truth; the small tags mark sample products while the studio is young."
      />

      <Reveal className="mt-10">
        <div className="flex flex-wrap gap-2" role="tablist" data-testid="products-filter">
          {FILTERS.map((f) => (
            <button
              key={f}
              role="tab"
              aria-selected={filter === f}
              data-testid={`products-filter-${f.toLowerCase().replace(/\s/g, "-")}`}
              onClick={() => setFilter(f)}
              className={`label-mono rounded-full border px-4 py-2 transition-all ${filter === f ? "border-peri bg-peri/15 text-peri" : "border-border text-muted-foreground hover:border-peri/50 hover:text-foreground"}`}
            >
              {f}
            </button>
          ))}
        </div>
      </Reveal>

      <motion.div layout className="mt-10 grid gap-6 lg:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {list.map((p, i) => (
            <motion.div
              key={p.slug}
              id={p.slug}
              layout
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.4, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
            >
              <TiltCard testid={`product-page-card-${p.slug}`} className="h-full">
                <SpotlightCard className="flex h-full flex-col p-7 sm:p-9">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge kind={p.status}>{p.status}</Badge>
                    <Badge dashed>{p.tag}</Badge>
                  </div>
                  <h2 className="mt-5 font-display text-3xl font-extrabold lowercase tracking-tightest">{p.name}</h2>
                  <p className="mt-1 text-sm font-medium text-peri">{p.kind}</p>
                  <p className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground">{p.desc}</p>
                  <p className="mt-4 text-xs font-semibold text-foreground/80">{p.vibe}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {p.tech.map((t) => <span key={t} className="label-mono rounded-md border border-border px-2 py-1 text-[9px] text-muted-foreground">{t}</span>)}
                  </div>
                  <div className="mt-6 border-t border-border pt-5">
                    <Link to={`/products/${p.slug}`} data-testid={`product-detail-link-${p.slug}`} className="group inline-flex items-center gap-2 text-sm font-semibold text-peri">
                      Open the {p.name} page <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </div>
                </SpotlightCard>
              </TiltCard>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      <div id="bottom" className="mt-20 rounded-3xl border border-border bg-surface p-8 text-center sm:p-14" data-testid="products-cta">
        <SplitLines lines={["Want something built", "just for you?"]} className="font-display text-3xl font-extrabold tracking-tightest sm:text-4xl" />
        <Reveal delay={0.15}>
          <p className="mx-auto mt-4 max-w-md text-sm text-muted-foreground">That's the other arm of Netran — client builds, MVPs in weeks, and AI features that work.</p>
          <Link to="/contact" data-testid="products-cta-quote" className="btn-primary mt-7 inline-flex px-7 py-3.5 text-sm">Start a project <ArrowRight size={14} /></Link>
        </Reveal>
      </div>
    </main>
  );
};

export default Products;
