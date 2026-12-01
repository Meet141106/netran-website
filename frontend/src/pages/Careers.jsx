import { Link } from "react-router-dom";
import { MapPin, Waves, Rocket, Compass, Mail, ArrowRight, GraduationCap } from "lucide-react";
import { Reveal, SectionHead, SplitLines } from "../components/fx";
import SeoHead from "../components/SeoHead";
import { EmailActions } from "../components/EmailActions";
import PitchForm from "../components/PitchForm";
import { SITE } from "../data/content";

const INTERNSHIPS = [
  { title: "Engineering Intern (Mumbai / Remote)", note: "Engineering students welcome — especially from Mumbai colleges (D.J. Sanghvi, VJTI, SPIT). Real GitHub repos, real PR reviews, real production code." },
  { title: "Design & Research Intern", note: "Curiosity and portfolio over pedigree. Bring real user problem thinking and a Figma prototype you are proud to walk through." },
];

const PERKS = [
  "Remote-first, async-friendly",
  "Work on real systems, not throwaway tickets",
  "Your name on what you ship",
  "Flexible hours around exams and classes",
  "Learn the full engineering stack of a modern studio",
  "Direct founder mentorship, no corporate fog",
];

const HOW_IT_WORKS = [
  { step: "01", title: "Send a short pitch", body: "Who you are, what you build, and one thing you shipped that you're proud of. A link to your work beats a long resume." },
  { step: "02", title: "A real conversation", body: "If it's a fit, we talk — a 30-minute call with Meet. No whiteboard gauntlet, no trick questions." },
  { step: "03", title: "A small trial task", body: "A focused, scoped piece of real work so both sides get to feel the fit before committing." },
  { step: "04", title: "Join the internship", body: "Project work with clear scope, weekly check-ins, and your name on what ships." },
];

const Careers = () => (
  <main id="top" className="mx-auto max-w-7xl px-5 pb-24 pt-32 lg:px-8" data-testid="careers-page">
    <SeoHead
      title="Software & Design Internships in Mumbai — Netran"
      description="Hands-on engineering and UI/UX design internships at Netran Studio in Mumbai, India."
      path="/careers"
      jsonLd={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://netran.in/" },
          { "@type": "ListItem", position: 2, name: "Internships", item: "https://netran.in/careers" },
        ],
      }}
    />
    <SectionHead
      as="h1"
      eyebrow="internships"
      lines={["Intern with a studio", "that ships."]}
      desc="Netran offers hands-on internships for student developers and designers who care about software craft. Work on real projects, learn the full stack, and ship code with your name on it."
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

    {/* internships */}
    <section id="internships" className="mt-16 scroll-mt-28">
      <Reveal><p className="eyebrow">internship tracks</p></Reveal>
      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {INTERNSHIPS.map((r, i) => (
          <Reveal key={r.title} delay={i * 0.07}>
            <div className="card-surface flex h-full items-start gap-4 p-7" data-testid={`internship-${i}`}>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-peri/15 text-peri"><GraduationCap size={19} /></span>
              <div className="flex-1">
                <h3 className="font-display text-lg font-bold tracking-tight">{r.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{r.note}</p>
                <a href="#pitch" data-testid={`internship-apply-${i}`} className="label-mono mt-4 inline-flex items-center gap-1.5 text-[10px] text-peri">
                  pitch for this track <ArrowRight size={11} />
                </a>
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
        <div className="mt-6">
          <EmailActions prefix="prefer email?" compact testIdPrefix="careers-email" />
        </div>
      </div>
    </section>
  </main>
);

export default Careers;
