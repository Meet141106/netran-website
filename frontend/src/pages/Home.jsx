import Hero from "../components/ShardHero";
import { ProofStrip, WhatWeBuild, ProductShowcase, ServicesBento, CaseStudies } from "../components/home/HomeStory";
import { ProcessTimeline, Playground, FounderNote } from "../components/home/HomeJourney";
import { TechMarquee, TrustArea, JournalPreview, FinalCTA } from "../components/home/HomeClosing";

const Home = () => (
  <main data-testid="home-page">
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
