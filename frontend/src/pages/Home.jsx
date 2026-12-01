import Hero from "../components/ShardHero";
import SeoHead from "../components/SeoHead";
import { ProofStrip, WhatWeBuild, ProductShowcase, ServicesBento, CaseStudies } from "../components/home/HomeStory";
import { ProcessTimeline, Playground, FounderNote } from "../components/home/HomeJourney";
import { TechMarquee, TrustArea, JournalPreview, FinalCTA } from "../components/home/HomeClosing";

const HOME_SCHEMA = [
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Netran",
    url: "https://netran.in/",
  },
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Netran",
    url: "https://netran.in/",
    email: "contact@netran.in",
    founder: { "@type": "Person", name: "Meet Patel" },
    areaServed: ["Mumbai", "India", "Worldwide"],
    sameAs: [
      "https://github.com/Meet141106",
      "https://www.linkedin.com/in/meetpatel14/",
    ],
  },
];

const Home = () => (
  <main data-testid="home-page">
    <SeoHead
      title="Netran Studio — AI Products & Software Development from India"
      description="Netran Studio builds AI products, custom web & mobile apps, SaaS platforms, and workflow automation from Mumbai, India."
      path="/"
      jsonLd={HOME_SCHEMA}
    />
    <Hero />
    <ProofStrip />
    <WhatWeBuild />
    <ProductShowcase />
    <ServicesBento />
    <CaseStudies />
    <ProcessTimeline />
    <Playground />
    <FounderNote />
    <TechMarquee />
    <TrustArea />
    <JournalPreview />
    <FinalCTA />
  </main>
);

export default Home;
