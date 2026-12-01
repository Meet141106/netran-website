import { Link } from "react-router-dom";
import { ArrowRight, Mail, Mountain, Waves, Compass, GraduationCap } from "lucide-react";
import { Reveal, SectionHead, SplitLines, Badge, Magnetic } from "../components/fx";
import SeoHead from "../components/SeoHead";
import { EmailActions } from "../components/EmailActions";
import { VALUES, SITE, FOUNDER } from "../data/content";

const TIMELINE = [
  { when: "Foundations & First Systems", what: "Engineering early desktop & management systems: a Python + Tkinter Hospital Management System, Blood Donor Management, and logistics builds. The focus was simple: build software that solves a concrete problem." },
  { when: "Diploma in IT (94.6%)", what: "Completed Diploma in Information Technology at SVKM's Shri Bhagubhai Mafatlal Polytechnic, graduating with a 94.60% aggregate (9.44 GPA) and deep grounding in software development fundamentals." },
  { when: "B.Tech IT & Netran", what: "Pursuing B.Tech in Information Technology at SVKM's Dwarkadas J. Sanghvi College of Engineering, Mumbai. Founded Netran to build software with momentum — shipping real products, client systems, and AI tools." },
  { when: "Hackathon & Research Wins", what: "Awarded 1st Runner-Up at HackOps 2025 for CareerVerse (AI recruitment engine), and presented peer-reviewed research at Technoscript 2025 for Communica (NGO community platform)." },
];

const About = () => (
  <main id="top" className="mx-auto max-w-7xl px-5 pb-24 pt-32 lg:px-8" data-testid="about-page">
    <SeoHead
      title="About Meet Patel & Netran Studio — Mumbai, India"
      description="Meet Patel is the founder of Netran, a Mumbai software studio building AI products, web applications, and Flutter mobile apps."
      path="/about"
      jsonLd={[
        {
          "@context": "https://schema.org",
          "@type": "Person",
          name: "Meet Patel",
          jobTitle: "Founder & Full-Stack Developer",
          worksFor: { "@type": "Organization", name: "Netran", url: "https://netran.in/" },
          alumniOf: [
            "SVKM's Dwarkadas J. Sanghvi College of Engineering",
            "SVKM's Shri Bhagubhai Mafatlal Polytechnic",
          ],
          sameAs: [
            "https://github.com/Meet141106",
            "https://www.linkedin.com/in/meetpatel14/",
          ],
        },
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://netran.in/" },
            { "@type": "ListItem", position: 2, name: "About", item: "https://netran.in/about" },
          ],
        },
      ]}
    />
    {/* story */}
    <section>
      <SectionHead
        as="h1"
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
          <div className="space-y-3 mt-6">
            <div className="card-surface flex items-start gap-4 p-5" data-testid="founder-education">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-peri/15 text-peri"><GraduationCap size={18} /></span>
              <div>
                <p className="font-semibold text-foreground text-sm">{FOUNDER.degree}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{FOUNDER.college}</p>
                <p className="mt-0.5 text-[10px] text-peri font-mono">{FOUNDER.year}</p>
              </div>
            </div>
            <div className="card-surface flex items-start gap-4 p-5" data-testid="founder-diploma">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-400"><GraduationCap size={18} /></span>
              <div>
                <p className="font-semibold text-foreground text-sm">{FOUNDER.diploma}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">SVKM's Shri Bhagubhai Mafatlal Polytechnic, Mumbai</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <Reveal>
            <div className="card-surface p-6" data-testid="about-photo-area">
              <div className="flex aspect-[4/3] flex-col items-center justify-center rounded-xl border border-border bg-gradient-to-br from-raised to-deep p-6 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-peri/30 bg-peri/10">
                  <img src={SITE.assets.iconN} alt="Netran Studio icon" width={36} height={36} loading="lazy" decoding="async" className="h-9 w-9 object-contain" />
                </div>
                <h4 className="mt-4 font-display text-xl font-bold">Meet Patel</h4>
                <p className="label-mono mt-1 text-[10px] text-peri">Founder &amp; Full-Stack Developer</p>
                <p className="mt-2 text-xs text-muted-foreground max-w-xs">
                  Mumbai, India • D.J. Sanghvi B.Tech IT • HackOps '25 1st Runner-Up
                </p>
                <div className="mt-5 flex items-center justify-center gap-5">
                  {SITE.socials.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      className="label-mono text-[10px] text-peri hover:underline"
                    >
                      {s.label} ↗
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="card-surface p-6">
              <p className="label-mono text-[10px] text-peri">what netran builds</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Full-stack web platforms, cross-platform Flutter mobile apps, and applied AI workflows — built from {SITE.location} ({SITE.coords}).
              </p>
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
          <p className="label-mono mt-4 text-[10px] text-muted-foreground/70">focus areas: {FOUNDER.interests.slice(0, 3).join(" • ")}</p>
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
              <div data-testid="about-email">
                <EmailActions testIdPrefix="about-email" />
              </div>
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
