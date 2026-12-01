import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Clock, Cpu, Package } from "lucide-react";
import { Reveal, SectionHead, SplitLines } from "../components/fx";
import SeoHead from "../components/SeoHead";
import NotFound from "./NotFound";

export const CORE_SERVICES = [
  {
    slug: "ai-product-development",
    title: "AI Product Development",
    seoTitle: "AI Product Development Services in India — Netran Studio",
    seoDescription:
      "Production LLM workflows, AI agents, RAG pipelines, and intelligent automation built in Mumbai, India for startups and teams worldwide.",
    eyebrow: "service · ai engineering",
    headline: ["AI products built", "for real users."],
    summary:
      "From scoped LLM assistants to automated document and support workflows, we engineer reliable AI features with guardrails, latency tuning, and predictable API costs.",
    timeline: "2–6 weeks",
    deliverables: [
      "Production AI feature or multi-step agent pipeline",
      "Prompt engineering, structured outputs, and safety guardrails",
      "Latency, streaming UX, and token-cost optimization",
      "Automated evaluation & API integration tests",
    ],
    tech: ["Python", "FastAPI", "OpenAI", "Gemini API", "LangChain", "React"],
    relatedWork: { name: "CareerVerse & Communica", to: "/work" },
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
    relatedWork: { name: "Operations CRM", to: "/products/operations-crm" },
  },
  {
    slug: "web-development",
    title: "Web Development",
    seoTitle: "Web Application & Frontend Development — Netran Studio",
    seoDescription:
      "High-performance React and Next.js web applications, marketing sites, and technical SEO foundations engineered in Mumbai, India.",
    eyebrow: "service · web engineering",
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
    relatedWork: { name: "Selected Work", to: "/work" },
  },
  {
    slug: "mobile-app-development",
    title: "Mobile App Development",
    seoTitle: "Cross-Platform Mobile App Development — Netran Studio",
    seoDescription:
      "Android and iOS mobile apps built with Flutter and React Native—smooth interactions, offline-ready caching, and clean backend APIs.",
    eyebrow: "service · mobile apps",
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
    relatedWork: { name: "Our Process", to: "/process" },
  },
  {
    slug: "product-design",
    title: "Product Design (UI/UX)",
    seoTitle: "UI/UX & Product Design Studio — Netran Studio",
    seoDescription:
      "User flows, Figma design systems, and interactive prototypes designed to make complex software clear and intuitive.",
    eyebrow: "service · product design",
    headline: ["Interfaces that", "get out of the way."],
    summary:
      "Practical UI/UX design focused on user clarity, accessible contrast in light and dark themes, and reusable component systems ready for engineering.",
    timeline: "2–5 weeks",
    deliverables: [
      "User journey mapping & information architecture",
      "Tokenized design system in Figma (typography, color, spacing)",
      "Interactive clickable prototypes for early validation",
      "Developer-ready specs & responsive breakpoint layouts",
    ],
    tech: ["Figma", "Tailwind CSS", "Design Systems", "Accessibility"],
    relatedWork: { name: "About Netran Studio", to: "/about" },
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
            <Link to="/contact" className="btn-primary flex w-full items-center justify-center gap-2 px-5 py-3 text-sm">
              Start a project <ArrowRight size={14} />
            </Link>
            <Link to={service.relatedWork.to} className="btn-ghost flex w-full items-center justify-center gap-2 px-5 py-2.5 text-xs">
              Explore {service.relatedWork.name} <ArrowRight size={12} />
            </Link>
          </div>
        </Reveal>
      </div>

      <Reveal className="mt-16">
        <p className="label-mono text-muted-foreground">other core services</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {others.map((o) => (
            <Link
              key={o.slug}
              to={`/services/${o.slug}`}
              className="group rounded-2xl border border-border bg-card p-5 transition-colors hover:border-peri/50"
            >
              <p className="font-display text-base font-bold group-hover:text-peri">{o.title}</p>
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
