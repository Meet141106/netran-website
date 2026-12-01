import { Link } from "react-router-dom";
import { ArrowRight, Clock, Globe, Mail, MapPin, Phone } from "lucide-react";
import { Reveal, SectionHead, SplitLines } from "../components/fx";
import SeoHead from "../components/SeoHead";
import { CORE_SERVICES } from "./ServiceDetail";
import { SITE } from "../data/content";
import { trackEmailClick, trackPhoneClick } from "../utils/analytics";

const TIMEZONES = [
  { region: "India (IST)", window: "Full-day overlap (09:30–19:30 IST)", note: "Mumbai engineering base" },
  { region: "UK & Europe (GMT / CET)", window: "5+ hours daily overlap", note: "Afternoon IST syncs" },
  { region: "MENA (GST / AST)", window: "6+ hours daily overlap", note: "Real-time Slack & calls" },
  { region: "US East & West (ET / PT)", window: "Morning ET / late-day PT handoffs", note: "Async demos + overlap calls" },
];

const Mumbai = () => (
  <main id="top" className="mx-auto max-w-7xl px-5 pb-24 pt-32 lg:px-8" data-testid="mumbai-location-page">
    <SeoHead
      title="AI & Software Development Studio in Mumbai, India — Netran Studio"
      description="Netran Studio is an engineering studio in Mumbai, India building AI products, custom software, web & mobile apps for Indian and global teams."
      path="/locations/mumbai"
      jsonLd={[
        {
          "@context": "https://schema.org",
          "@type": "ProfessionalService",
          name: "Netran Studio",
          url: "https://netran.in/locations/mumbai",
          email: SITE.email,
          telephone: "+918369201414",
          address: {
            "@type": "PostalAddress",
            addressLocality: "Mumbai",
            addressRegion: "Maharashtra",
            addressCountry: "IN",
          },
          areaServed: ["Mumbai", "India", "United States", "United Kingdom", "Europe", "MENA"],
        },
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://netran.in/" },
            { "@type": "ListItem", position: 2, name: "Mumbai Studio", item: "https://netran.in/locations/mumbai" },
          ],
        },
      ]}
    />

    <SectionHead
      as="h1"
      eyebrow="mumbai · india"
      lines={["Engineered in Mumbai.", "Built for global teams."]}
      desc="Netran Studio operates from Mumbai, Maharashtra, India—combining direct senior engineering with reliable timezone overlap for founders and businesses across India, the US, UK, Europe, and MENA."
    />

    <div className="mt-12 grid gap-6 lg:grid-cols-3">
      <Reveal className="rounded-3xl border border-border bg-card p-7 lg:col-span-2">
        <p className="label-mono flex items-center gap-2 text-[10px] text-peri">
          <Globe size={12} /> India &amp; Global Collaboration
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {TIMEZONES.map((tz) => (
            <div key={tz.region} className="rounded-2xl border border-border bg-surface p-5">
              <p className="font-display text-base font-bold">{tz.region}</p>
              <p className="mt-1 text-sm text-foreground/90">{tz.window}</p>
              <p className="label-mono mt-2 text-[10px] text-muted-foreground">{tz.note}</p>
            </div>
          ))}
        </div>
      </Reveal>

      <Reveal delay={0.08} className="flex flex-col justify-between gap-6 rounded-3xl border border-border bg-surface p-7">
        <div className="space-y-4">
          <p className="label-mono flex items-center gap-2 text-[10px] text-peri">
            <MapPin size={12} /> Studio Contact
          </p>
          <p className="text-sm text-muted-foreground">Mumbai, Maharashtra, India</p>
          <div className="space-y-2 text-sm">
            <a
              href={`mailto:${SITE.email}`}
              onClick={trackEmailClick}
              className="flex items-center gap-2 font-medium hover:text-peri"
            >
              <Mail size={14} className="text-peri" /> {SITE.email}
            </a>
            <a
              href={SITE.telHref}
              onClick={trackPhoneClick}
              className="flex items-center gap-2 font-medium hover:text-peri"
            >
              <Phone size={14} className="text-peri" /> {SITE.phone}
            </a>
          </div>
          <p className="label-mono flex items-center gap-2 text-[10px] text-muted-foreground">
            <Clock size={12} /> Replies within 24 hours
          </p>
        </div>

        <Link to="/contact" className="btn-primary flex w-full items-center justify-center gap-2 px-5 py-3 text-sm">
          Book free consultation <ArrowRight size={14} />
        </Link>
      </Reveal>
    </div>

    <Reveal className="mt-16">
      <p className="label-mono text-muted-foreground">core services from our mumbai studio</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CORE_SERVICES.map((s) => (
          <Link
            key={s.slug}
            to={`/services/${s.slug}`}
            className="group rounded-2xl border border-border bg-card p-6 transition-colors hover:border-peri/50"
          >
            <h2 className="font-display text-lg font-bold group-hover:text-peri">{s.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{s.seoDescription}</p>
            <span className="label-mono mt-4 inline-flex items-center gap-1 text-[10px] text-peri">
              Explore service <ArrowRight size={11} />
            </span>
          </Link>
        ))}
      </div>
    </Reveal>

    <div className="mt-20 rounded-3xl border border-border bg-surface p-10 text-center sm:p-14">
      <SplitLines lines={["Looking for a technical partner in Mumbai?"]} className="font-display text-3xl font-extrabold tracking-tightest sm:text-4xl" />
      <Reveal delay={0.1}>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/contact" className="btn-primary px-7 py-3.5 text-sm">
            Start a project <ArrowRight size={14} />
          </Link>
          <Link to="/products" className="btn-ghost px-6 py-3.5 text-sm">
            Explore our products
          </Link>
          <Link to="/process" className="btn-ghost px-6 py-3.5 text-sm">
            See our process
          </Link>
        </div>
      </Reveal>
    </div>
  </main>
);

export default Mumbai;
