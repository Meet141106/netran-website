import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Reveal, SectionHead, Badge, TiltCard, SpotlightCard, SplitLines } from "../components/fx";
import { CASES } from "../data/content";

const Work = () => (
  <main id="top" className="mx-auto max-w-7xl px-5 pb-24 pt-32 lg:px-8" data-testid="work-page">
    <SectionHead
      eyebrow="case studies"
      lines={["How Netran runs", "a project."]}
      desc="Three sample engagements, end to end — challenge, approach, result. They're labelled as samples because we don't dress up fiction as fact. Yours could be the first real one."
    />

    <div className="mt-14 space-y-8">
      {CASES.map((c, i) => (
        <Reveal key={c.slug} delay={0.05}>
          <TiltCard testid={`work-case-${c.slug}`} max={3}>
            <SpotlightCard className={`grid gap-8 p-8 sm:p-12 lg:grid-cols-[1.2fr_1fr] ${i % 2 ? "lg:grid-cols-[1fr_1.2fr]" : ""}`}>
              <div className={i % 2 ? "lg:order-2" : ""}>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge dashed>{c.tag}</Badge>
                  <span className="label-mono text-[10px] text-muted-foreground">{String(i + 1).padStart(2, "0")} / 03</span>
                </div>
                <h2 className="mt-5 font-display text-3xl font-extrabold tracking-tightest sm:text-4xl">{c.name}</h2>
                <p className="mt-1 text-sm font-medium text-peri">{c.kind}</p>

                <div className="mt-8 grid gap-6 sm:grid-cols-3">
                  {[
                    ["Challenge", c.challenge],
                    ["Approach", c.approach],
                    ["Result", c.result],
                  ].map(([label, body]) => (
                    <div key={label}>
                      <p className="label-mono text-[10px] text-peri">{label}</p>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className={`flex flex-col justify-between gap-6 rounded-2xl border border-border bg-surface p-6 ${i % 2 ? "lg:order-1" : ""}`} data-testid={`work-visual-${c.slug}`}>
                {/* stylized product visual — abstract shard composition */}
                <div className="relative h-48 overflow-hidden rounded-xl bg-deep" aria-hidden="true">
                  <div className="absolute -left-6 top-6 h-40 w-16 rotate-12 bg-peri/25" />
                  <div className="absolute left-16 top-0 h-40 w-8 rotate-12 bg-peri/40" />
                  <div className="absolute left-32 top-10 h-32 w-24 -rotate-6 bg-indigoelectric/30" />
                  <div className="absolute right-6 bottom-6 h-24 w-24 rotate-45 border border-peri/40" />
                  <div className="absolute right-10 top-4 h-10 w-10 bg-peri" style={{ clipPath: "polygon(50% 0, 100% 60%, 20% 100%)" }} />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {c.tech.map((t) => <span key={t} className="label-mono rounded-md border border-border px-2 py-1 text-[9px] text-muted-foreground">{t}</span>)}
                </div>
                <p className="label-mono text-[10px] text-muted-foreground">qualitative results only — we never invent numbers</p>
              </div>
            </SpotlightCard>
          </TiltCard>
        </Reveal>
      ))}
    </div>

    <div id="bottom" className="mt-20 rounded-3xl border border-dashed border-border p-10 text-center sm:p-16" data-testid="work-your-slot">
      <p className="label-mono text-peri">your project could be here</p>
      <SplitLines lines={["The next case study", "has a blank name."]} className="mt-4 font-display text-3xl font-extrabold tracking-tightest sm:text-4xl" />
      <Reveal delay={0.12}>
        <Link to="/contact" data-testid="work-cta-quote" className="btn-primary mt-7 inline-flex px-7 py-3.5 text-sm">Claim the slot <ArrowRight size={14} /></Link>
      </Reveal>
    </div>

    <Reveal className="mt-14">
      <Link to="/services" className="group inline-flex items-center gap-2 text-sm font-semibold text-peri" data-testid="work-services-link">
        See everything we can build for you <ArrowUpRight size={14} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </Link>
    </Reveal>
  </main>
);

export default Work;
