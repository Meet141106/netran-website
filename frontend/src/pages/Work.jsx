import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Reveal, SectionHead, Badge, TiltCard, SpotlightCard, SplitLines } from "../components/fx";
import SeoHead from "../components/SeoHead";
import { CASES } from "../data/content";

const CASE_SERVICE_LINKS = {
  "operations-crm": { label: "Custom Software Development", to: "/services/custom-software-development" },
  careerverse: { label: "AI Product Development", to: "/services/ai-product-development" },
  communica: { label: "Mobile App Development", to: "/services/mobile-app-development" },
};

const Work = () => (
  <main id="top" className="mx-auto max-w-7xl px-5 pb-16 pt-28 lg:px-8" data-testid="work-page">
    <SeoHead
      title="Case Studies & Custom CRM Work — Netran Studio"
      description="Engineering case studies by Netran: Travel & Visa Operations CRM, CareerVerse AI recruitment portal, and Communica Flutter NGO platform."
      path="/work"
      jsonLd={[
        {
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Selected Work & Case Studies — Netran Studio",
          url: "https://netran.in/work",
          mainEntity: CASES.map((c) => ({
            "@type": "CreativeWork",
            name: c.name,
            description: c.challenge,
            url: `https://netran.in/products/${c.slug}`,
          })),
        },
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://netran.in/" },
            { "@type": "ListItem", position: 2, name: "Work", item: "https://netran.in/work" },
          ],
        },
      ]}
    />
    <SectionHead
      as="h1"
      eyebrow="case studies"
      lines={["How Netran runs", "a project."]}
      desc="Three real systems and builds, end to end — challenge, approach, and verified technical outcomes across client operations, AI tooling, and civic mobile software."
    />

    <div className="mt-10 space-y-6">
      {CASES.map((c, i) => (
        <Reveal key={c.slug} delay={0.05}>
          <TiltCard testid={`work-case-${c.slug}`} max={3}>
            <SpotlightCard
              className={`grid items-center gap-6 p-6 sm:p-8 lg:grid-cols-[1.25fr_1fr] ${
                i % 2 ? "lg:grid-cols-[1fr_1.25fr]" : ""
              }`}
            >
              <div className={i % 2 ? "lg:order-2" : ""}>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge dashed>{c.tag}</Badge>
                  <span className="label-mono text-[10px] text-muted-foreground">
                    {String(i + 1).padStart(2, "0")} / 03
                  </span>
                </div>
                <h2 className="mt-4 font-display text-2xl font-extrabold tracking-tightest sm:text-3xl">
                  {c.name}
                </h2>
                <p className="mt-1 text-sm font-medium text-peri">{c.kind}</p>

                <div className="mt-5 grid gap-4 sm:grid-cols-3">
                  {[
                    ["Challenge", c.challenge],
                    ["Approach", c.approach],
                    ["Result", c.result],
                  ].map(([label, body]) => (
                    <div key={label}>
                      <p className="label-mono text-[10px] text-peri">{label}</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{body}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div
                className={`flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-4 sm:p-5 ${
                  i % 2 ? "lg:order-1" : ""
                }`}
                data-testid={`work-visual-${c.slug}`}
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-border bg-deep">
                  <img
                    src={c.image}
                    alt={`${c.name} — ${c.imageLabel || "Concept preview"}`}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <span className="label-mono absolute bottom-2 right-2 rounded-full border border-white/15 bg-ink/85 px-2.5 py-0.5 text-[9px] text-white/85 backdrop-blur-sm">
                    {c.imageLabel || "Concept preview"}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {c.tech.map((t) => (
                      <span
                        key={t}
                        className="label-mono rounded-md border border-border px-2 py-1 text-[9px] text-muted-foreground"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  {CASE_SERVICE_LINKS[c.slug] && (
                    <Link
                      to={CASE_SERVICE_LINKS[c.slug].to}
                      className="label-mono inline-flex items-center gap-1 text-[10px] text-peri hover:underline"
                    >
                      {CASE_SERVICE_LINKS[c.slug].label} <ArrowUpRight size={11} />
                    </Link>
                  )}
                </div>
              </div>
            </SpotlightCard>
          </TiltCard>
        </Reveal>
      ))}
    </div>

    <div
      id="bottom"
      className="mt-12 rounded-3xl border border-dashed border-border p-8 text-center sm:p-12"
      data-testid="work-your-slot"
    >
      <p className="label-mono text-peri">start a build</p>
      <SplitLines
        lines={["Have a project in mind?", "Let's build something useful together."]}
        className="mt-3 font-display text-2xl font-extrabold tracking-tightest sm:text-4xl"
      />
      <Reveal delay={0.12}>
        <Link to="/contact" data-testid="work-cta-quote" className="btn-primary mt-6 inline-flex px-7 py-3.5 text-sm">
          Start a conversation <ArrowRight size={14} />
        </Link>
      </Reveal>
    </div>

    <Reveal className="mt-10">
      <Link
        to="/services"
        className="group inline-flex items-center gap-2 text-sm font-semibold text-peri"
        data-testid="work-services-link"
      >
        See everything we can build for you{" "}
        <ArrowUpRight size={14} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </Link>
    </Reveal>
  </main>
);

export default Work;
