import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { MapPin, Waves, Rocket, Compass, Mail, ArrowRight, GraduationCap, Code2, Palette, FlaskConical } from "lucide-react";
import { Reveal, SectionHead, SpotlightCard, SplitLines, Badge } from "../components/fx";
import PitchForm from "../components/PitchForm";
import { SITE } from "../data/content";

const ROLES = [
  { icon: Code2, title: "Frontend Engineer", type: "Contract / Project", status: "Open", blurb: "React, motion and pixel-perfect builds. You care about 60fps and the last 4px." },
  { icon: FlaskConical, title: "AI / Backend Engineer", type: "Contract / Project", status: "Open", blurb: "LLM features, RAG, FastAPI. You ship working intelligence, not demos." },
  { icon: Palette, title: "Product Designer", type: "Contract / Project", status: "Open", blurb: "UI/UX with taste and motion sense. You design in Figma and defend your choices." },
];

const INTERNSHIPS = [
  { title: "Engineering Intern", note: "Students welcome — especially from Mumbai colleges. Real code, real reviews, real ships." },
  { title: "Design Intern", note: "Portfolio over pedigree. Bring curiosity and a Figma file you're proud of." },
];

const PERKS = [
  "Remote-first, async-friendly",
  "Work on products, not just tickets",
  "Your name on what you ship",
  "Flexible hours around studies",
  "Learn the full stack of a real studio",
  "Straight feedback, no corporate fog",
];

const HOW_IT_WORKS = [
  { step: "01", title: "Send a short pitch", body: "Who you are, what you build, and one thing you shipped that you're proud of. A link to your work beats a long resume." },
  { step: "02", title: "A real conversation", body: "If it's a fit, we talk — a 30-minute call with Meet. No whiteboard gauntlet, no trick questions." },
  { step: "03", title: "A paid trial task", body: "A small, scoped, paid piece of real work. Both sides get to feel the fit before committing." },
  { step: "04", title: "Join the crew", body: "Ongoing project work with clear scope, weekly check-ins, and your name on what ships." },
];

const Careers = () => (
  <main id="top" className="mx-auto max-w-7xl px-5 pb-24 pt-32 lg:px-8" data-testid="careers-page">
    <SectionHead
      eyebrow="careers & collaborate"
      lines={["Build with a studio", "that ships."]}
      desc="Netran is small by design. When a project needs more hands, we bring in collaborators who care about craft. Here's how to join — and how to pitch."
    />

    {/* who we are strip */}
    <Reveal className="mt-10">
      <div className="flex flex-wrap items-center gap-x-8 gap-y-3 rounded-2xl border border-border bg-surface px-6 py-5" data-testid="careers-traits">
        <span className="label-mono flex items-center gap-2 text-[10px] text-muted-foreground"><MapPin size={12} className="text-peri" /> {SITE.location}</span>
        <span className="label-mono flex items-center gap-2 text-[10px] text-muted-foreground"><Waves size={12} className="text-peri" /> remote-first</span>
        <span className="label-mono flex items-center gap-2 text-[10px] text-muted-foreground"><Rocket size={12} className="text-peri" /> ship fast, learn faster</span>
        <span className="label-mono flex items-center gap-2 text-[10px] text-muted-foreground"><Compass size={12} className="text-peri" /> curious &amp; hands-on</span>
      </div>
    </Reveal>

    {/* open roles */}
    <section id="roles" className="mt-16 scroll-mt-28">
      <Reveal><p className="eyebrow">open roles</p></Reveal>
      <div className="mt-8 grid gap-5 lg:grid-cols-3">
        {ROLES.map((r, i) => (
          <Reveal key={r.title} delay={i * 0.07}>
            <SpotlightCard className="flex h-full flex-col p-7" testid={`role-${i}`}>
              <div className="flex items-start justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-peri/15 text-peri"><r.icon size={19} /></span>
                <Badge kind="Live">{r.status}</Badge>
              </div>
              <h3 className="mt-4 font-display text-xl font-bold tracking-tight">{r.title}</h3>
              <p className="label-mono mt-1 text-[10px] text-muted-foreground">{r.type}</p>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{r.blurb}</p>
              <a href="#pitch" data-testid={`role-apply-${i}`} className="label-mono mt-5 inline-flex items-center gap-1.5 text-[10px] text-peri">
                pitch for this <ArrowRight size={11} />
              </a>
            </SpotlightCard>
          </Reveal>
        ))}
      </div>
    </section>

    {/* internships */}
    <section id="internships" className="mt-20 scroll-mt-28">
      <Reveal><p className="eyebrow">internships</p></Reveal>
      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {INTERNSHIPS.map((r, i) => (
          <Reveal key={r.title} delay={i * 0.07}>
            <div className="card-surface flex h-full items-start gap-4 p-7" data-testid={`internship-${i}`}>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-peri/15 text-peri"><GraduationCap size={19} /></span>
              <div>
                <h3 className="font-display text-lg font-bold tracking-tight">{r.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{r.note}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>

    {/* how pitching works + perks */}
    <section className="mt-20 grid gap-12 lg:grid-cols-2">
      <div>
        <Reveal><p className="eyebrow">how pitching works</p></Reveal>
        <div className="mt-8 space-y-0">
          {HOW_IT_WORKS.map((s, i) => (
            <Reveal key={s.step} delay={i * 0.05}>
              <div className="flex gap-5 pb-7" data-testid={`pitch-step-${i}`}>
                <div className="flex flex-col items-center">
                  <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-peri/40 font-mono text-[10px] font-bold text-peri">{s.step}</span>
                  {i < HOW_IT_WORKS.length - 1 && <span className="mt-1 w-px flex-1 bg-border" />}
                </div>
                <div className="pb-1">
                  <h3 className="font-display text-base font-bold tracking-tight">{s.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
      <div>
        <Reveal><p className="eyebrow">why work here</p></Reveal>
        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {PERKS.map((p, i) => (
            <Reveal key={p} delay={i * 0.04}>
              <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3.5 text-sm" data-testid={`perk-${i}`}>
                <span className="h-1.5 w-1.5 shrink-0 rotate-45 bg-peri" />{p}
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal delay={0.2}>
          <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
            Netran is a young studio, so this isn't a corner office — it's a seat at the table where things actually get built. If you want your work to matter and your name on it, you'll fit right in.
          </p>
        </Reveal>
      </div>
    </section>

    {/* pitch form */}
    <section id="pitch" className="mt-24 scroll-mt-28" data-testid="pitch-section">
      <div className="rounded-3xl border border-border bg-surface p-8 sm:p-12">
        <SplitLines lines={["Send your pitch."]} className="font-display text-3xl font-extrabold tracking-tightest sm:text-4xl" />
        <Reveal delay={0.1}>
          <p className="mt-4 max-w-md text-sm text-muted-foreground">
            One short, honest message. It goes straight to Meet and gets a reply within 24 hours — no HR black hole.
          </p>
          <div className="mt-8"><PitchForm /></div>
        </Reveal>
        <p className="label-mono mt-6 flex items-center gap-2 text-[10px] text-muted-foreground">
          <Mail size={12} className="text-peri" /> prefer email? {SITE.email}
        </p>
      </div>
    </section>
  </main>
);

export default Careers;
