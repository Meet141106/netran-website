import { Link } from "react-router-dom";
import { ArrowRight, Mail, Mountain, Waves, Compass, GraduationCap } from "lucide-react";
import { Reveal, SectionHead, SplitLines, Badge, Magnetic } from "../components/fx";
import { VALUES, SITE, FOUNDER } from "../data/content";

const TIMELINE = [
  { when: "The first systems", what: "A Hospital Management System in Python + Tkinter — one of Meet's early projects — followed by Blood Donor Management, Courier Management, an e-commerce build and CareerVerse. The bug bites for good." },
  { when: "The name", what: "Netran is born. The name carries an ambition: build technology that matters — ideas into useful products, experiences people genuinely value." },
  { when: "Today", what: "A studio of one plus collaborators: shipping products, taking client builds, learning from every rapid." },
  { when: "Next summit", what: `B.Tech IT at ${FOUNDER.college.split(",")[0]} — likely final year (pending confirmation). Netran by night, growing one honest project at a time.` },
];

const About = () => (
  <main id="top" className="mx-auto max-w-7xl px-5 pb-24 pt-32 lg:px-8" data-testid="about-page">
    {/* story */}
    <section>
      <SectionHead
        eyebrow="about the studio"
        lines={["A friend who builds.", "That's Meet."]}
        desc="Meet means friend — and that's the whole brand promise. Working with Netran should feel like teaming up with a talented friend who happens to ship excellent software."
      />
      <div className="mt-14 grid gap-10 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-5 text-base leading-relaxed text-muted-foreground" data-testid="about-story">
          <p>{FOUNDER.intro[0]}</p>
          <p>{FOUNDER.intro[1]}</p>
          <p>{FOUNDER.intro[2]}</p>
          <p className="text-foreground font-semibold">
            "We build things people keep."
          </p>
          <div className="card-surface mt-6 flex items-start gap-4 p-6" data-testid="founder-education">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-peri/15 text-peri"><GraduationCap size={19} /></span>
            <div>
              <p className="font-semibold text-foreground">{FOUNDER.degree}</p>
              <p className="mt-1 text-sm text-muted-foreground">{FOUNDER.college}</p>
              <p className="mt-1 text-xs text-muted-foreground/70">{FOUNDER.year}</p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl border border-border">
              <img
                src="https://images.unsplash.com/photo-1612860173150-1b469df784cc?crop=entropy&cs=srgb&fm=jpg&q=85"
                alt="Minimal modern architecture in Mumbai"
                loading="lazy"
                className="h-64 w-full object-cover opacity-80"
                data-testid="about-mumbai-photo"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
              <p className="label-mono absolute bottom-4 left-5 text-white/90">{SITE.coords} — home water</p>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="card-surface p-6" data-testid="about-photo-area">
              <div className="flex aspect-[4/3] items-center justify-center rounded-xl border border-dashed border-border bg-surface">
                <div className="text-center">
                  <Mountain size={22} className="mx-auto text-peri" />
                  <p className="label-mono mt-3 text-[10px] text-muted-foreground">[Founder photo & trip shots — coming soon]</p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>

    {/* values */}
    <section id="values" className="mt-24 scroll-mt-28">
      <SectionHead eyebrow="values" lines={["Four rules we paddle by."]} />
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {VALUES.map((v, i) => (
          <Reveal key={v.title} delay={i * 0.06}>
            <div className="card-surface h-full p-7" data-testid={`value-${i}`}>
              <span className="label-mono text-peri">0{i + 1}</span>
              <h3 className="mt-3 font-display text-lg font-bold leading-snug tracking-tight">{v.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{v.desc}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>

    {/* why netran + early projects */}
    <section className="mt-24 grid gap-10 lg:grid-cols-2">
      <div>
        <SectionHead eyebrow="why netran" lines={["Technology that matters."]} />
        <Reveal delay={0.1}>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-muted-foreground" data-testid="about-why-netran">{FOUNDER.whyNetran}</p>
        </Reveal>
      </div>
      <div>
        <SectionHead eyebrow="early builds" lines={["Where the craft started."]} />
        <div className="mt-8 flex flex-wrap gap-2" data-testid="about-early-projects">
          {FOUNDER.earlyProjects.map((p) => (
            <div key={p.name} className="rounded-xl border border-border bg-card px-4 py-3">
              <p className="text-sm font-semibold">{p.name}</p>
              <p className="label-mono mt-1 text-[9px] text-muted-foreground">{p.note}</p>
            </div>
          ))}
        </div>
        <Reveal delay={0.1}>
          <p className="label-mono mt-4 text-[10px] text-muted-foreground/70">favourite trip: {FOUNDER.favouriteTrip}</p>
        </Reveal>
      </div>
    </section>

    {/* timeline */}
    <section className="mt-24">
      <SectionHead eyebrow="the journey so far" lines={["Every rapid taught something."]} />
      <div className="mt-12 space-y-0">
        {TIMELINE.map((t, i) => (
          <Reveal key={t.when} delay={i * 0.05}>
            <div className="flex gap-6 pb-8" data-testid={`about-timeline-${i}`}>
              <div className="flex flex-col items-center">
                <span className="mt-1.5 h-3 w-3 shrink-0 rotate-45 border border-peri bg-peri/40" />
                {i < TIMELINE.length - 1 && <span className="mt-1 w-px flex-1 bg-border" />}
              </div>
              <div className="pb-2">
                <h3 className="font-display text-lg font-bold tracking-tight">{t.when}</h3>
                <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">{t.what}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>

    {/* mission + cta */}
    <section className="mt-24 rounded-3xl border border-border bg-surface p-10 sm:p-16" data-testid="about-mission">
      <div className="flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="label-mono text-peri">mission</p>
          <SplitLines
            lines={["Make India the obvious place", "world-class products come from."]}
            className="mt-4 max-w-2xl font-display text-2xl font-extrabold leading-snug tracking-tightest sm:text-3xl"
          />
          <Reveal delay={0.15}>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <Magnetic>
                <Link to="/contact" className="btn-primary inline-flex px-6 py-3.5 text-sm" data-testid="about-cta">Say hi — first call is free <ArrowRight size={14} /></Link>
              </Magnetic>
              <a href={`mailto:${SITE.founderEmail}`} className="label-mono flex items-center gap-2 text-muted-foreground transition-colors hover:text-peri" data-testid="about-email">
                <Mail size={13} /> {SITE.founderEmail}
              </a>
            </div>
          </Reveal>
        </div>
        <div className="flex gap-4 text-muted-foreground" aria-hidden="true">
          <Waves size={20} className="text-peri" />
          <Compass size={20} className="text-peri/60" />
        </div>
      </div>
    </section>
  </main>
);

export default About;
