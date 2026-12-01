import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ImageOff } from "lucide-react";
import { Reveal, SectionHead, Badge, TiltCard, SpotlightCard, SplitLines } from "../components/fx";
import SeoHead from "../components/SeoHead";
import { PRODUCTS } from "../data/content";
import { usePrefersReducedMotion } from "../lib/hooks";

const FILTERS = ["All", ...Array.from(new Set(PRODUCTS.map((p) => p.status)))];

const ProductPreviewImage = ({ product }) => {
  const [failed, setFailed] = useState(false);
  const label = product.imageLabel || "Concept preview";

  return (
    <div className="relative mt-5 aspect-[16/9] w-full overflow-hidden rounded-xl border border-border bg-deep">
      {!failed && product.image ? (
        <img
          src={product.image}
          alt={`${product.name} — ${label}`}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div
          className="flex h-full w-full flex-col items-center justify-center gap-2 px-4 text-center text-muted-foreground"
          role="img"
          aria-label={`${product.name} — ${label} unavailable`}
        >
          <ImageOff size={20} className="text-peri/70" />
          <span className="label-mono text-[10px]">{product.name} — {label}</span>
        </div>
      )}
      <span className="label-mono absolute bottom-2.5 right-2.5 rounded-full border border-white/15 bg-ink/80 px-2.5 py-1 text-[9px] text-white/85 backdrop-blur-sm">
        {label}
      </span>
    </div>
  );
};

const Products = () => {
  const [filter, setFilter] = useState("All");
  const reduced = usePrefersReducedMotion();
  const list = PRODUCTS.filter((p) => filter === "All" || p.status === filter);

  return (
    <main id="top" className="mx-auto max-w-7xl px-5 pb-24 pt-32 lg:px-8" data-testid="products-page">
      <SeoHead
        title="Products & Prototypes — Netran Studio"
        description="Explore AI products, mobile applications, client workflow software, and web experiments built by Netran Studio in Mumbai."
        path="/products"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://netran.in/" },
            { "@type": "ListItem", position: 2, name: "Products", item: "https://netran.in/products" },
          ],
        }}
      />
      <SectionHead
        as="h1"
        eyebrow="our products"
        lines={["Apps, games & SaaS,", "shipped by us."]}
        desc="Netran builds and engineers its own products, systems, and experiments — labelled with verified statuses and real implementation details."
      />

      <Reveal className="mt-10">
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter products by status"
          data-testid="products-filter"
        >
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              data-testid={`products-filter-${f.toLowerCase().replace(/\s/g, "-")}`}
              onClick={() => setFilter(f)}
              className={`label-mono rounded-full border px-4 py-2 transition-all ${
                filter === f
                  ? "border-peri bg-peri/15 text-peri"
                  : "border-border text-muted-foreground hover:border-peri/50 hover:text-foreground"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </Reveal>

      <motion.div layout={!reduced} className="mt-10 grid gap-6 lg:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {list.map((p, i) => (
            <motion.div
              key={p.slug}
              id={p.slug}
              layout={!reduced}
              initial={reduced ? false : { opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
              transition={
                reduced
                  ? { duration: 0 }
                  : { duration: 0.4, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }
              }
              className="h-full"
            >
              <TiltCard testid={`product-page-card-${p.slug}`} className="h-full">
                <SpotlightCard className="flex h-full flex-col p-6 sm:p-8">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge kind={p.status}>{p.status}</Badge>
                    <Badge dashed>{p.tag}</Badge>
                  </div>
                  <h2 className="mt-5 font-display text-2xl font-extrabold lowercase tracking-tightest sm:text-3xl">
                    {p.name}
                  </h2>
                  <p className="mt-1 text-sm font-medium text-peri">{p.kind}</p>
                  <ProductPreviewImage product={p} />
                  <p className="mt-5 flex-1 text-sm leading-relaxed text-muted-foreground">{p.desc}</p>
                  <p className="mt-4 text-xs font-semibold text-foreground/80">{p.vibe}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {p.tech.map((t) => (
                      <span
                        key={t}
                        className="label-mono rounded-md border border-border px-2 py-1 text-[9px] text-muted-foreground"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="mt-6 border-t border-border pt-5">
                    <Link
                      to={`/products/${p.slug}`}
                      data-testid={`product-detail-link-${p.slug}`}
                      className="group inline-flex items-center gap-2 text-sm font-semibold text-peri"
                    >
                      Open the {p.name} page{" "}
                      <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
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
          <p className="mx-auto mt-4 max-w-md text-sm text-muted-foreground">
            That's the other arm of Netran — client builds, MVPs in weeks, and AI features that work.
          </p>
          <Link to="/contact" data-testid="products-cta-quote" className="btn-primary mt-7 inline-flex px-7 py-3.5 text-sm">
            Start a project <ArrowRight size={14} />
          </Link>
        </Reveal>
      </div>
    </main>
  );
};

export default Products;
