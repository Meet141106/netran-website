import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Clock, ArrowUpRight } from "lucide-react";
import { Reveal, SectionHead } from "../components/fx";
import { JOURNAL_POSTS } from "../data/content";

const Journal = () => {
  useEffect(() => {
    document.title = "Blog — Netran";
    return () => {
      document.title = "Netran — Building AI products from India.";
    };
  }, []);

  return (
  <main id="top" className="mx-auto max-w-7xl px-5 pb-24 pt-32 lg:px-8" data-testid="blog-page">
    <SectionHead
      eyebrow="blog"
      lines={["Blog & field notes."]}
      desc="Essays on shipping, AI craft and building from Mumbai — written by Meet, dated and real."
    />
    <div className="mt-14 grid gap-5 lg:grid-cols-3">
      {JOURNAL_POSTS.map((p, i) => (
        <Reveal key={p.slug} delay={i * 0.07}>
          <Link to={`/blog/${p.slug}`} data-testid={`blog-post-${p.slug}`} className="card-surface group flex h-full flex-col p-7 transition-all duration-300 hover:-translate-y-1 hover:border-peri/50">
            <div className="flex items-center justify-between">
              <span className="label-mono text-peri">{p.category}</span>
              <span className="label-mono text-[9px] text-muted-foreground">{p.date}</span>
            </div>
            <h2 className="mt-4 font-display text-xl font-bold leading-snug tracking-tight transition-colors group-hover:text-peri">{p.title}</h2>
            <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{p.excerpt}</p>
            <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
              <span className="label-mono flex items-center gap-1.5 text-[10px] text-muted-foreground"><Clock size={11} /> {p.minutes} min</span>
              <span className="label-mono flex items-center gap-1.5 text-[10px] text-peri">read <ArrowUpRight size={11} /></span>
            </div>
          </Link>
        </Reveal>
      ))}
    </div>
  </main>
  );
};

export default Journal;
