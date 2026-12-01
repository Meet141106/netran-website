import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Clock, Cpu, Package } from "lucide-react";
import { Reveal, SectionHead, SplitLines } from "../components/fx";
import SeoHead from "../components/SeoHead";
import NotFound from "./NotFound";
import { trackServiceCtaClick } from "../utils/analytics";

export const CORE_SERVICES = [
  {
    slug: "ai-product-development",
    title: "AI Product Development",
    seoTitle: "AI Product Development Company in India — Netran Studio",
    seoDescription:
      "Production LLM products, RAG pipelines, and custom AI applications engineered in Mumbai, India for startups and teams worldwide.",
    eyebrow: "service · ai product development",
    headline: ["AI products built", "for real users."],
    summary:
      "From scoped LLM assistants to full-stack AI applications, we engineer reliable AI products with structured outputs, guardrails, latency tuning, and predictable API costs.",
    timeline: "2–6 weeks",
    deliverables: [
      "Production AI application or multi-step LLM feature",
      "RAG retrieval, prompt engineering, and output guardrails",
      "Streaming UX, latency optimization, and cost controls",
      "Automated API integration & regression tests",
    ],
    tech: ["Python", "FastAPI", "OpenAI", "Gemini API", "LangChain", "React"],
    proofProducts: [
      { name: "CareerVerse", to: "/products/careerverse" },
      { name: "Communica", to: "/products/communica" },
    ],
    faqs: [
      {
        q: "Do we own the source code and prompts?",
        a: "Yes. Every repository, prompt template, and integration built for your project is 100% your intellectual property.",
      },
      {
        q: "How do you keep LLM costs and hallucinations under control?",
        a: "We use schema-constrained outputs, retrieval grounding, model routing, and automated eval checks before launch.",
      },
    ],
  },
  {
    slug: "ai-workflow-automation",
    title: "AI Workflow Automation",
    seoTitle: "AI Workflow & Business Automation Agency — Netran Studio",
    seoDescription:
      "Automate repetitive lead routing, email triage, document parsing, and internal operations with reliable AI agents and webhook pipelines.",
    eyebrow: "service · ai workflow automation",
    headline: ["Automate the work", "slowing teams down."],
    summary:
      "We connect your existing tools—CRM, email, spreadsheets, and databases—with deterministic Python APIs and AI classification/extraction so manual ops run automatically.",
    timeline: "2–5 weeks",
    deliverables: [
      "End-to-end automated workflow & webhook orchestration",
      "AI document extraction, triage, and structured summaries",
      "Idempotent retries, rate-limit pacing, and failure alerts",
      "Monitoring dashboard & handover documentation",
    ],
    tech: ["Python", "FastAPI", "OpenAI", "Gemini API", "MongoDB", "PostgreSQL"],
    proofProducts: [
      { name: "Operations CRM", to: "/products/operations-crm" },
      { name: "Communica", to: "/products/communica" },
    ],
    faqs: [
      {
        q: "Can you integrate with our existing CRM, Zoho, or database?",
        a: "Yes. We build directly against REST APIs, webhooks, MongoDB, PostgreSQL, and email APIs without forcing a tool migration.",
      },
      {
        q: "What happens if an external API rate-limits or fails?",
        a: "We implement concurrency locks, exponential backoff, and persistent database state so no submission or task is silently lost.",
      },
    ],
  },
  {
    slug: "custom-software-development",
    title: "Custom Software Development",
    seoTitle: "Custom Software & SaaS Development — Netran Studio",
    seoDescription:
      "Full-stack custom software, internal operations tools, and multi-tenant SaaS platforms engineered with clean architecture and full IP ownership.",
    eyebrow: "service · custom software",
    headline: ["Software shaped", "around your ops."],
    summary:
      "We replace brittle spreadsheets and manual handoffs with fast, maintainable web software—complete with role-based access, clean database schemas, and documented deployments.",
    timeline: "6–14 weeks",
    deliverables: [
      "Full-stack application & relational/document schema design",
      "Role-based authentication, audit logs, and admin dashboards",
      "REST APIs, CSV exports, and third-party webhook integrations",
      "Production deployment, monitoring, and full IP handover",
    ],
    tech: ["React", "Next.js", "FastAPI", "Node.js", "PostgreSQL", "MongoDB"],
    proofProducts: [
      { name: "Operations CRM", to: "/products/operations-crm" },
      { name: "CareerVerse", to: "/products/careerverse" },
    ],
    faqs: [
      {
        q: "How do you price custom software builds?",
        a: "After a free 30-minute discovery call, we scope deliverables clearly and quote either a flat milestone price or a transparent monthly sprint retainer.",
      },
      {
        q: "Do you work with international clients outside India?",
        a: "Yes. Based in Mumbai (IST), we collaborate smoothly with teams across India, the US, UK, Europe, and MENA.",
      },
    ],
  },
  {
    slug: "web-development",
    title: "Web App Development",
    seoTitle: "Web Application & Frontend Development — Netran Studio",
    seoDescription:
      "High-performance React and Next.js web applications, marketing sites, and technical SEO foundations engineered in Mumbai, India.",
    eyebrow: "service · web app development",
    headline: ["Fast web apps", "that rank & convert."],
    summary:
      "Responsive React and Next.js web applications built for Core Web Vitals, accessibility, clean semantic HTML, and crisp interaction across desktop and mobile.",
    timeline: "3–8 weeks",
    deliverables: [
      "Responsive React or Next.js frontend architecture",
      "Technical SEO metadata, structured data, and sitemap setup",
      "Core Web Vitals optimization (LCP, CLS, INP)",
      "CMS, contact workflows, and analytics integration",
    ],
    tech: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Cloudflare Pages"],
    proofProducts: [
      { name: "Shardfall", to: "/products/shardfall" },
      { name: "CareerVerse", to: "/products/careerverse" },
    ],
    faqs: [
      {
        q: "Do you handle technical SEO and Cloudflare deployment?",
        a: "Yes. We configure semantic HTML, canonical URLs, JSON-LD schema, sitemaps, and edge caching on Cloudflare Pages.",
      },
      {
        q: "Can you upgrade an existing slow React site?",
        a: "Yes. We audit bundle size, rendering, Core Web Vitals, and API reliability without throwing away your existing design.",
      },
    ],
  },
  {
    slug: "mobile-app-development",
    title: "Mobile App Development",
    seoTitle: "Cross-Platform Mobile App Development — Netran Studio",
    seoDescription:
      "Android and iOS mobile apps built with Flutter and React Native—smooth interactions, offline-ready caching, and clean backend APIs.",
    eyebrow: "service · mobile app development",
    headline: ["Android & iOS", "from one codebase."],
    summary:
      "Cross-platform mobile applications engineered for smooth 60fps interactions, reliable offline/cache handling, and unified backend APIs.",
    timeline: "6–12 weeks",
    deliverables: [
      "Cross-platform Android & iOS builds",
      "Design system & responsive mobile UI kit in Figma",
      "State management, local caching, and push notifications",
      "Play Store & App Store release preparation",
    ],
    tech: ["Flutter", "React Native", "Dart", "TypeScript", "FastAPI"],
    proofProducts: [
      { name: "Communica", to: "/products/communica" },
      { name: "Operations CRM", to: "/products/operations-crm" },
    ],
    faqs: [
      {
        q: "Flutter or React Native — which do you recommend?",
        a: "We choose based on your team and UI needs: Flutter for custom high-FPS interfaces, React Native when sharing TypeScript logic with a web app.",
      },
      {
        q: "Do you build the backend APIs for the mobile app too?",
        a: "Yes. We ship both the mobile client and the FastAPI/Node backend, auth, and database.",
      },
    ],
  },
  {
    slug: "mvp-development",
    title: "Startup MVP Development",
    seoTitle: "Startup MVP Development Studio (4–6 Weeks) — Netran Studio",
    seoDescription:
      "Go from idea to a live, testable software MVP in 4–6 weeks. Fixed-scope engineering from Mumbai for founders in India and worldwide.",
    eyebrow: "service · startup mvp",
    headline: ["Ship a real MVP", "in four to six weeks."],
    summary:
      "Focused sprints turning a founder's core hypothesis into a live, testable product in real users' hands—without bloated agencies or six-month delays.",
    timeline: "4–6 weeks",
    deliverables: [
      "Scoped core workflow (only what validates demand)",
      "Weekly working staging builds & direct founder syncs",
      "Production frontend, backend, database & analytics",
      "Clean codebase ready to scale post-launch",
    ],
    tech: ["React", "Next.js", "FastAPI", "MongoDB", "PostgreSQL", "Cloudflare"],
    proofProducts: [
      { name: "CareerVerse", to: "/products/careerverse" },
      { name: "Operations CRM", to: "/products/operations-crm" },
    ],
    relatedBlog: { title: "Read: The Six-Week MVP", to: "/blog/six-week-mvp" },
    faqs: [
      {
        q: "How do you ship a working MVP in 4–6 weeks?",
        a: "We cut non-essential admin/vanity features in week 1 and ship the core user loop first. Read our breakdown in The Six-Week MVP.",
      },
      {
        q: "Can we extend the MVP after launch?",
        a: "Yes. We write clean, tested code with zero lock-in so either Netran Studio or your in-house team can iterate immediately.",
      },
    ],
  },
];

const ServiceDetail = () => {
  const { slug } = useParams();
  const service = CORE_SERVICES.find((s) => s.slug === slug);
  if (!service) return <NotFound />;

  const others = CORE_SERVICES.filter((s) => s.slug !== service.slug);

  return (
    <main id="top" className="mx-auto max-w-7xl px-5 pb-24 pt-32 lg:px-8" data-testid={`service-detail-${service.slug}`}>
      <SeoHead
        title={service.seoTitle}
        description={service.seoDescription}
        path={`/services/${service.slug}`}
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: service.title,
            serviceType: service.title,
            provider: { "@type": "Organization", name: "Netran Studio", url: "https://netran.in/" },
            areaServed: ["Mumbai", "India", "Worldwide"],
            description: service.seoDescription,
            url: `https://netran.in/services/${service.slug}`,
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: service.faqs.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "https://netran.in/" },
              { "@type": "ListItem", position: 2, name: "Services", item: "https://netran.in/services" },
              { "@type": "ListItem", position: 3, name: service.title, item: `https://netran.in/services/${service.slug}` },
            ],
          },
        ]}
      />

      <Link to="/services" className="label-mono inline-flex items-center gap-2 text-[11px] text-muted-foreground hover:text-peri">
        <ArrowLeft size={13} /> All services
      </Link>

      <div className="mt-6">
        <SectionHead as="h1" eyebrow={service.eyebrow} lines={service.headline} desc={service.summary} />
      </div>

      <div className="mt-14 grid gap-6 lg:grid-cols-3">
        <Reveal className="rounded-3xl border border-border bg-card p-7 lg:col-span-2">
          <p className="label-mono flex items-center gap-2 text-[10px] text-peri">
            <Package size={12} /> What is included
          </p>
          <ul className="mt-5 space-y-3">
            {service.deliverables.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-foreground/90">
                <Check size={16} className="mt-0.5 shrink-0 text-peri" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-7 border-t border-border pt-6">
            <p className="label-mono text-[10px] text-muted-foreground">live engineering proof</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {service.proofProducts.map((p) => (
                <Link key={p.to} to={p.to} className="btn-ghost px-4 py-2 text-xs">
                  {p.name} <ArrowRight size={12} />
                </Link>
              ))}
              <Link to="/work" className="btn-ghost px-4 py-2 text-xs">
                Selected Work <ArrowRight size={12} />
              </Link>
              {service.relatedBlog && (
                <Link to={service.relatedBlog.to} className="btn-ghost px-4 py-2 text-xs text-peri">
                  {service.relatedBlog.title} <ArrowRight size={12} />
                </Link>
              )}
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.08} className="flex flex-col justify-between gap-6 rounded-3xl border border-border bg-surface p-7">
          <div>
            <p className="label-mono flex items-center gap-2 text-[10px] text-peri">
              <Cpu size={12} /> Stack &amp; timeline
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {service.tech.map((t) => (
                <span key={t} className="label-mono rounded-md border border-border px-2.5 py-1 text-[10px] text-muted-foreground">
                  {t}
                </span>
              ))}
            </div>
            <p className="label-mono mt-5 flex items-center gap-2 text-[10px] text-muted-foreground">
              <Clock size={12} /> Typical timeline: {service.timeline}
            </p>
          </div>

          <div className="space-y-3 border-t border-border pt-5">
            <Link to="/contact" onClick={() => trackServiceCtaClick(service.slug)} className="btn-primary flex w-full items-center justify-center gap-2 px-5 py-3 text-sm">
              Start a project <ArrowRight size={14} />
            </Link>
            <Link to="/process" className="btn-ghost flex w-full items-center justify-center gap-2 px-5 py-2.5 text-xs">
              See our 5-station process <ArrowRight size={12} />
            </Link>
          </div>
        </Reveal>
      </div>

      <Reveal className="mt-14">
        <p className="label-mono text-muted-foreground">frequently asked questions</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {service.faqs.map((f) => (
            <div key={f.q} className="rounded-2xl border border-border bg-card p-6">
              <h2 className="font-display text-base font-bold">{f.q}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </div>
          ))}
        </div>
      </Reveal>

      <Reveal className="mt-14">
        <p className="label-mono text-muted-foreground">other core services</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {others.map((o) => (
            <Link
              key={o.slug}
              to={`/services/${o.slug}`}
              className="group rounded-2xl border border-border bg-card p-5 transition-colors hover:border-peri/50"
            >
              <p className="font-display text-sm font-bold group-hover:text-peri">{o.title}</p>
              <p className="mt-1.5 text-xs text-muted-foreground">{o.timeline}</p>
            </Link>
          ))}
        </div>
      </Reveal>

      <div className="mt-20 rounded-3xl border border-border bg-surface p-10 text-center sm:p-14">
        <SplitLines lines={["Ready to scope your build?"]} className="font-display text-3xl font-extrabold tracking-tightest sm:text-4xl" />
        <Reveal delay={0.1}>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/contact" className="btn-primary px-7 py-3.5 text-sm">
              Book free consultation <ArrowRight size={14} />
            </Link>
            <Link to="/process" className="btn-ghost px-6 py-3.5 text-sm">
              See our 5-station process
            </Link>
          </div>
        </Reveal>
      </div>
    </main>
  );
};

export default ServiceDetail;
