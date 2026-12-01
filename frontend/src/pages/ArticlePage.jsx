import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, useScroll, useSpring } from "framer-motion";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Clock, PenLine, Twitter, Linkedin, Link2, Check } from "lucide-react";
import { Reveal, Badge } from "../components/fx";
import SeoHead from "../components/SeoHead";
import { JOURNAL_POSTS, FOUNDER } from "../data/content";

const ArticlePage = () => {
  const { slug } = useParams();
  const post = JOURNAL_POSTS.find((p) => p.slug === slug);
  const idx = JOURNAL_POSTS.findIndex((p) => p.slug === slug);
  const prev = JOURNAL_POSTS[(idx - 1 + JOURNAL_POSTS.length) % JOURNAL_POSTS.length];
  const next = JOURNAL_POSTS[(idx + 1) % JOURNAL_POSTS.length];
  const related = JOURNAL_POSTS.filter((p) => p.slug !== slug).slice(0, 2);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const [activeH, setActiveH] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  useEffect(() => {
    const onScroll = () => {
      const mid = window.innerHeight * 0.35;
      let current = "";
      (post?.sections || []).forEach((s) => {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= mid) current = s.id;
      });
      setActiveH(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [post]);

  if (!post)
    return (
      <main className="mx-auto max-w-7xl px-5 pb-24 pt-40 text-center lg:px-8" data-testid="article-not-found">
        <p className="font-display text-2xl font-extrabold">This essay went downstream.</p>
        <Link to="/blog" className="btn-primary mt-6 inline-flex px-6 py-3 text-sm">Back to the blog</Link>
      </main>
    );

  const shareUrl = `${window.location.origin}/blog/${post.slug}`;
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success("Article link copied.");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Copy failed — the link is in your address bar.");
    }
  };

  const shareTo = (network) => {
    const text = encodeURIComponent(`"${post.title}" — from the Netran blog`);
    const url = encodeURIComponent(shareUrl);
    const hrefs = {
      twitter: `https://twitter.com/intent/tweet?text=${text}&url=${url}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
    };
    window.open(hrefs[network], "_blank", "noopener,width=640,height=560");
  };

  return (
    <main id="top" className="relative" data-testid={`article-${post.slug}`}>
      <SeoHead
        title={`${post.title} — Netran Blog`}
        description={post.excerpt}
        path={`/blog/${post.slug}`}
        type="article"
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.title,
            description: post.excerpt,
            datePublished: post.date,
            author: { "@type": "Person", name: FOUNDER.name },
            publisher: { "@type": "Organization", name: "Netran Studio", url: "https://netran.in/" },
            mainEntityOfPage: `https://netran.in/blog/${post.slug}`,
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "https://netran.in/" },
              { "@type": "ListItem", position: 2, name: "Blog", item: "https://netran.in/blog" },
              { "@type": "ListItem", position: 3, name: post.title, item: `https://netran.in/blog/${post.slug}` },
            ],
          },
        ]}
      />
      <motion.div className="fixed left-0 top-0 z-[65] h-[3px] w-full origin-left bg-peri" style={{ scaleX: progress }} data-testid="reading-progress" />

      <div className="mx-auto max-w-7xl px-5 pb-24 pt-28 lg:px-8">
        <Reveal>
          <Link to="/blog" data-testid="article-back-link" className="label-mono inline-flex items-center gap-2 text-muted-foreground transition-colors hover:text-peri"><ArrowLeft size={12} /> blog</Link>
        </Reveal>

        <header className="mt-8 max-w-3xl">
          <div className="flex flex-wrap items-center gap-3">
            <Badge>{post.category}</Badge>
            <span className="label-mono flex items-center gap-1.5 text-[10px] text-muted-foreground"><Clock size={11} /> {post.minutes} min read</span>
            <span className="label-mono text-[10px] text-muted-foreground">{post.date}</span>
          </div>
          <Reveal delay={0.06}>
            <h1 className="mt-5 font-display text-3xl font-extrabold leading-[1.05] tracking-tightest sm:text-4xl lg:text-5xl">{post.title}</h1>
          </Reveal>
          <Reveal delay={0.12}>
            <div className="mt-5 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-peri/15 font-display font-extrabold text-peri">M</span>
              <div>
                <p className="text-sm font-semibold">{FOUNDER.name}</p>
                <p className="label-mono text-[9px] text-muted-foreground">{FOUNDER.role}</p>
              </div>
            </div>
          </Reveal>
        </header>

        <div className="mt-14 grid gap-12 lg:grid-cols-[220px_minmax(0,680px)_1fr]">
          {/* TOC */}
          <aside className="hidden lg:block">
            <nav className="sticky top-28" aria-label="Table of contents" data-testid="article-toc">
              <p className="label-mono text-[10px] text-muted-foreground">on this page</p>
              <ul className="mt-4 space-y-2.5">
                {post.sections.map((s) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      data-testid={`toc-${s.id}`}
                      className={`block border-l-2 pl-3 text-xs transition-all ${activeH === s.id ? "border-peri font-semibold text-peri" : "border-border text-muted-foreground hover:border-peri/50 hover:text-foreground"}`}
                    >
                      {s.h2}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          {/* body */}
          <article className="min-w-0" data-testid="article-body">
            {post.sections.map((s, i) => (
              <Reveal key={s.id} delay={0.03}>
                <section id={s.id} className={`scroll-mt-28 ${i ? "mt-14" : ""}`}>
                  <h2 className="font-display text-2xl font-extrabold tracking-tightest sm:text-3xl">{s.h2}</h2>
                  <p className="mt-4 text-base leading-[1.85] text-muted-foreground">{s.body}</p>
                </section>
              </Reveal>
            ))}

            {/* share */}
            <div className="mt-14 flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-5" data-testid="article-share">
              <span className="label-mono text-[10px] text-muted-foreground">share this one</span>
              <div className="flex gap-2">
                <button onClick={() => shareTo("twitter")} data-testid="share-x" aria-label="Share on X" className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-peri hover:text-peri"><Twitter size={14} /></button>
                <button onClick={() => shareTo("linkedin")} data-testid="share-linkedin" aria-label="Share on LinkedIn" className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-peri hover:text-peri"><Linkedin size={14} /></button>
                <button onClick={copyLink} data-testid="share-copy" aria-label="Copy link" className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-peri hover:text-peri">{copied ? <Check size={14} className="text-emerald-400" /> : <Link2 size={14} />}</button>
              </div>
            </div>

            {/* contextual internal links + CTA */}
            <div className="mt-12 rounded-3xl border border-border bg-surface p-7 sm:p-8" data-testid="article-build-cta">
              <p className="label-mono text-peri">build with netran studio</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Turning ideas into production software? Explore our core capabilities or book a free 30-minute consultation.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link to="/services/mvp-development" className="btn-ghost px-4 py-2 text-xs">Startup MVP Development →</Link>
                <Link to="/services/ai-product-development" className="btn-ghost px-4 py-2 text-xs">AI Product Development →</Link>
                <Link to="/products/careerverse" className="btn-ghost px-4 py-2 text-xs">CareerVerse →</Link>
                <Link to="/contact" className="btn-primary px-5 py-2 text-xs">Start a project →</Link>
              </div>
            </div>

            {/* prev / next */}
            <nav className="mt-8 grid gap-4 sm:grid-cols-2" aria-label="More articles">
              <Link to={`/blog/${prev.slug}`} data-testid="article-prev" className="card-surface group p-5 transition-colors hover:border-peri/50">
                <span className="label-mono flex items-center gap-2 text-[10px] text-muted-foreground"><ArrowLeft size={11} /> previous</span>
                <p className="mt-2 text-sm font-semibold leading-snug transition-colors group-hover:text-peri">{prev.title}</p>
              </Link>
              <Link to={`/blog/${next.slug}`} data-testid="article-next" className="card-surface group p-5 text-right transition-colors hover:border-peri/50">
                <span className="label-mono flex items-center justify-end gap-2 text-[10px] text-muted-foreground">next <ArrowRight size={11} /></span>
                <p className="mt-2 text-sm font-semibold leading-snug transition-colors group-hover:text-peri">{next.title}</p>
              </Link>
            </nav>
          </article>

          <div className="hidden lg:block" />
        </div>

        {/* related */}
        <section className="mt-20 border-t border-border pt-14" data-testid="article-related">
          <p className="eyebrow">related reading</p>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {related.map((p) => (
              <Reveal key={p.slug}>
                <Link to={`/blog/${p.slug}`} data-testid={`related-${p.slug}`} className="card-surface group flex h-full flex-col p-6 transition-all duration-300 hover:-translate-y-1 hover:border-peri/50">
                  <span className="label-mono text-peri">{p.category}</span>
                  <h3 className="mt-3 font-display text-lg font-bold leading-snug tracking-tight transition-colors group-hover:text-peri">{p.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{p.excerpt}</p>
                  <span className="label-mono mt-4 flex items-center gap-1.5 text-[10px] text-muted-foreground"><Clock size={11} /> {p.minutes} min · {p.date}</span>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
};

export default ArticlePage;
