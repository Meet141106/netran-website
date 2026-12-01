export const SITE = {
  name: "netran",
  tagline: "Building AI products from India.",
  email: "contact@netran.in",
  phone: "+91 8369201414",
  telHref: "tel:+918369201414",
  handle: "@netran.ai",
  domain: "netran.in",
  location: "Mumbai, Maharashtra, India",
  coords: "18.9220° N, 72.8347° E",
  assets: {
    wordmark: "/assets/netran-wordmark.webp",
    iconN: "/assets/netran-icon-N.png",
    appIcon: "/assets/netran-app-icon.png",
  },
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/netran.ai/", icon: "instagram" },
    { label: "X", href: "https://x.com/netranai", icon: "twitter" },
    { label: "GitHub", href: "https://github.com/Meet141106", icon: "github" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/meetpatel14/", icon: "linkedin" },
  ],
};

export const NAV_LINKS = [
  { label: "Products", to: "/products", mega: "products" },
  { label: "Services", to: "/services", mega: "services" },
  { label: "Work", to: "/work" },
  { label: "About", to: "/about" },
  { label: "Blog", to: "/blog" },
  { label: "Contact", to: "/contact" },
];

export const PRODUCTS = [
  {
    slug: "careerverse",
    name: "CareerVerse",
    kind: "AI recruitment & placement engine",
    status: "Prototype",
    tag: "HackOps '25 1st Runner-Up",
    desc: "An AI-assisted recruitment portal engineered to close the gap between student resumes and tech job requirements. Evaluates applicant skills against industry profiles, identifies specific curriculum gaps, and scores overall placement readiness.",
    tech: ["React", "TypeScript", "Tailwind CSS", "Express.js", "Supabase", "Gemini NLP API"],
    vibe: "Resume parsing → curriculum gap analysis → placement readiness scoring.",
    features: [
      "AI-driven resume parsing and skill extraction",
      "Curriculum and tech-stack gap analysis",
      "Automated placement readiness scoring (0–100)",
      "Real-time recruiter applicant dashboard",
      "Candidate interview prep recommendations",
    ],
    roadmap: [
      { phase: "Hackathon MVP", items: ["HackOps 2025 1st Runner-Up build", "Resume parsing & NLP matching pipeline", "Placement coordinator portal"] },
      { phase: "Enhancement", items: ["Mock AI technical interviews", "College campus batch ingestion", "Automated skill gap study roadmaps"] },
      { phase: "Production Plan", items: ["Multi-tenant institutional licensing", "LMS & ATS integrations", "Verified candidate skill badges"] },
    ],
    platforms: ["Web", "Mobile web"],
    image: "/assets/careerverse-preview.jpg",
    imageLabel: "Concept preview",
    mock: {
      ai: true,
      title: "careerverse — placement engine",
      candidate: "Sample Profile — B.Tech IT",
      score: "Readiness Engine",
      matched: ["React.js", "TypeScript", "Node.js", "PostgreSQL"],
      gaps: ["Docker containerization", "Kubernetes basics"],
      status: "Sample evaluation flow",
    },
  },
  {
    slug: "communica",
    name: "Communica",
    kind: "NGO community & aid coordination platform",
    status: "Development",
    tag: "Technoscript '25 Research",
    desc: "A cross-platform mobile community application connecting verified NGOs, civic volunteers, and donors in Mumbai. Features emergency blood donor matching, physical item donation routing, and community event scheduling without intermediary friction.",
    tech: ["Flutter", "Dart", "Supabase", "Firebase", "PostgreSQL"],
    vibe: "Verified aid, real-time blood alerts, zero friction.",
    features: [
      "Emergency blood request broadcast with urgent radius alerts",
      "Verified NGO registry and operational credibility badges",
      "Physical goods and clothes donation scheduling",
      "Volunteer drive coordination and community calendar",
      "Published research architecture presented at Technoscript 2025",
    ],
    roadmap: [
      { phase: "Research & Prototype", items: ["Published in Technoscript 2025 conference proceedings", "Flutter mobile cross-platform client architecture", "Supabase real-time backend integration"] },
      { phase: "Field Testing", items: ["Pilot with Mumbai-based non-profit partners", "Donation verification receipt workflows", "Volunteer check-in tracking"] },
      { phase: "Expansion", items: ["Inter-city NGO federation", "Automated blood bank inventory feeds", "Offline-first sync mode"] },
    ],
    platforms: ["Android", "iOS (Flutter)"],
    image: "/assets/communica-preview.jpg",
    imageLabel: "Concept preview",
    mock: {
      community: true,
      title: "communica — civic aid hub",
      urgent: "Urgent Blood Request Broadcast",
      drives: "Volunteer & Supply Drive Scheduling",
      ngos: "Verified NGO Coordination Directory",
    },
  },
  {
    slug: "operations-crm",
    name: "Travel & Visa Operations CRM",
    kind: "Business workflow & operations platform",
    status: "Completed",
    tag: "Client Workflow Build",
    desc: "A centralized operations and workflow management platform engineered for complex international travel coordination and visa processing. Unifies client inquiries, automated quotation PDFs, multi-stage milestone tracking, and invoicing into one coherent operational dashboard.",
    tech: ["Next.js 14", "Express.js", "TypeScript", "Prisma ORM", "PostgreSQL (Cloud SQL)", "Docker"],
    vibe: "Inquiries → automated quotes → visa milestones → invoicing.",
    features: [
      "Inquiry and lead management pipeline with stage-based qualification",
      "Automated PDF quotation and itemized itinerary generation",
      "Multi-stage visa workflow tracking with milestone notifications",
      "Client directory, booking calendar, and task delegation",
      "GST-compliant invoicing and payment status reconciliation",
      "Role-based access control and encrypted database architecture",
    ],
    roadmap: [
      { phase: "V1 Delivery", items: ["Complete operational rollout for client operations", "PostgreSQL schema on Cloud SQL with Prisma ORM", "Custom quote PDF generation engine"] },
      { phase: "Operational Enhancements", items: ["Automated WhatsApp / Email milestone alerts", "Document expiry reminder cron jobs", "Agent commission accounting module"] },
      { phase: "Confidentiality Notice", items: ["Custom client operational software", "Client branding and commercial identity fully anonymized", "Architecture review available on verified inquiry"] },
    ],
    platforms: ["Web", "Tablet / Mobile"],
    image: "/assets/operations-crm-preview.svg",
    imageLabel: "Concept preview",
    mock: {
      crm: true,
      title: "operations crm — workflow dashboard",
      metrics: [
        { label: "Lead Pipeline", value: "Stage-based" },
        { label: "Visa Tracking", value: "Multi-stage" },
        { label: "Quotations", value: "Automated PDF" },
      ],
      stages: ["Inquiry Capture", "Quote Accepted", "Docs Submitted", "Visa Approved", "Final Handover"],
    },
  },
  {
    slug: "shardfall",
    name: "Shardfall",
    kind: "In-browser canvas arcade game",
    status: "Playground",
    tag: "Playground Build",
    desc: "A lightweight, high-frame-rate browser canvas arcade run built right into the Netran website. Steer your shard through the river, catch glowing fragments, and test your reaction speed — zero downloads or installs needed.",
    tech: ["HTML5 Canvas", "JavaScript", "React", "Web Audio"],
    vibe: "One thumb. Sixty frames per second. Zero install.",
    features: [
      "Pure HTML5 canvas 2D rendering running at 60fps",
      "Fluid touch, keyboard (A/D or Arrows), and pointer controls",
      "Dynamic difficulty curve with accelerating shard flows",
      "Local high-score persistence via Web Storage",
      "Integrated live playground in the Netran website",
    ],
    roadmap: [
      { phase: "Live Mini-Game", items: ["Playable right here in the Netran Playground", "Smooth touch and keyboard controls", "Local high score persistence"] },
      { phase: "Playground Upgrades", items: ["Sound effects via Web Audio API", "Mobile haptics integration", "Additional visual themes"] },
      { phase: "Lab Experiment", items: ["WebAssembly physics prototype", "Community score board", "WebGL particle trails"] },
    ],
    platforms: ["Web Browser (Desktop & Mobile)"],
    image: "/assets/shardfall-preview.svg",
    imageLabel: "Concept preview",
    mock: {
      game: true,
      title: "shardfall — canvas engine",
    },
  },
];

export const CASES = [
  {
    slug: "operations-crm",
    name: "Travel & Visa Operations CRM",
    kind: "Business operations & workflow automation",
    tag: "Client System",
    image: "/assets/operations-crm-preview.svg",
    imageLabel: "Concept preview",
    challenge: "An international travel and visa consultancy was managing high-value client bookings, quotes, and complex multi-stage visa filings across disjointed spreadsheets and paper files.",
    approach: "Engineered a centralized web operations platform with role-based access control, automated PDF quote generation, dynamic visa milestone tracking, and invoicing.",
    result: "Replaced scattered spreadsheets with a unified operational system, eliminating missed follow-ups and giving staff live visibility into every client's visa status.",
    tech: ["Next.js 14", "Express.js", "Prisma ORM", "PostgreSQL", "Docker"],
    hue: "glow",
  },
  {
    slug: "careerverse",
    name: "CareerVerse",
    kind: "AI recruitment portal & readiness engine",
    tag: "HackOps '25 1st Runner-Up",
    image: "/assets/careerverse-preview.jpg",
    imageLabel: "Concept preview",
    challenge: "College graduates often face high rejection rates due to hidden curriculum gaps and unoptimized resumes that fail modern ATS filters.",
    approach: "Architected an automated AI assessment engine combining NLP resume parsing, syllabus gap detection, and placement readiness scoring. Delivered in a rapid hackathon sprint.",
    result: "Awarded 1st Runner-Up at HackOps 2025. Validated with student resumes and industry job descriptions.",
    tech: ["React", "TypeScript", "Express.js", "Supabase", "Gemini NLP API"],
    hue: "peri",
  },
  {
    slug: "communica",
    name: "Communica",
    kind: "NGO community & emergency aid platform",
    tag: "Research Project",
    image: "/assets/communica-preview.jpg",
    imageLabel: "Concept preview",
    challenge: "Grassroots non-profits and civic volunteers in Mumbai struggled with fragmented communication, delay in emergency blood needs, and uncoordinated donation logistics.",
    approach: "Designed a cross-platform Flutter application featuring real-time radius-based blood donor alerts, verified NGO credibility credentials, and structured item donation workflows.",
    result: "Peer-reviewed and presented as a published research paper at Technoscript 2025. Prototype validated through direct interviews with local community organizers.",
    tech: ["Flutter", "Dart", "Supabase", "Firebase", "PostgreSQL"],
    hue: "indigo",
  },
];

export const SERVICES = [
  { slug: "web-development", title: "Web development", blurb: "Fast, modern web applications and responsive sites that load instantaneously.", deliverables: ["Full-stack web application", "CMS or admin dashboard", "Performance & SEO baseline"], tech: ["React", "Next.js", "Node.js", "TypeScript"], timeline: "3–8 weeks" },
  { slug: "mobile-apps", title: "Mobile apps", blurb: "Cross-platform Android and iOS applications with native performance and smooth interactions.", deliverables: ["Cross-platform builds", "Clean UI kit in Figma", "State management & local cache"], tech: ["Flutter", "React Native", "Dart", "TypeScript"], timeline: "6–12 weeks" },
  { slug: "saas-software", title: "SaaS & custom software", blurb: "Full-stack operational software from database schema to user management and workflows.", deliverables: ["Multi-user application", "Role-based auth & access", "Deployment & documentation"], tech: ["Next.js", "Express.js", "FastAPI", "PostgreSQL"], timeline: "6–14 weeks" },
  { slug: "ai-automation", title: "AI, ML & automation", blurb: "LLM integrations, intelligent workflow agents, and NLP features that solve real workflow bottlenecks.", deliverables: ["Working AI feature or pipeline", "Prompt tuning & guardrails", "API latency & cost optimization"], tech: ["Gemini API", "OpenAI", "LangChain", "Python"], timeline: "2–6 weeks" },
  { slug: "ui-ux", title: "UI/UX & product design", blurb: "Thoughtful interface design and responsive layouts that look refined and feel intuitive.", deliverables: ["User journey flows", "Design system in Figma", "Interactive prototype"], tech: ["Figma", "Tailwind CSS", "Motion"], timeline: "2–5 weeks" },
  { slug: "game-development", title: "Playground & game prototypes", blurb: "Lightweight browser-based canvas games and interactive web experiments.", deliverables: ["Playable browser build", "Core game mechanics", "Responsive canvas controls"], tech: ["HTML5 Canvas", "JavaScript", "React", "WebGL"], timeline: "4–10 weeks" },
  { slug: "cloud-devops", title: "Cloud deployment & DevOps", blurb: "Containerized deployment pipelines and scalable cloud architecture setup.", deliverables: ["Docker containerization", "CI/CD automated pipeline", "Cloud host configuration"], tech: ["Docker", "Google Cloud", "Supabase", "GitHub Actions"], timeline: "1–4 weeks" },
  { slug: "cybersecurity", title: "Security audits & code review", blurb: "Practical application security assessments, secret sanitation, and vulnerability remediation.", deliverables: ["Code audit summary", "OWASP risk remediation", "Environment security checklist"], tech: ["OWASP", "Dependency audit", "Static analysis"], timeline: "1–3 weeks" },
  { slug: "data-engineering", title: "Data pipelines & database design", blurb: "Clean relational schemas, database migrations, and operational reporting dashboards.", deliverables: ["Relational schema design", "Automated migration scripts", "Reporting queries & views"], tech: ["PostgreSQL", "MongoDB", "Prisma ORM", "Python"], timeline: "2–6 weeks" },
  { slug: "qa-testing", title: "QA & automated testing", blurb: "Comprehensive automated API tests and end-to-end user flow verification.", deliverables: ["End-to-end test suites", "API integration tests", "Regression checklist"], tech: ["Playwright", "Pytest", "Jest"], timeline: "1–3 weeks" },
  { slug: "it-consulting", title: "Technical architecture & advisory", blurb: "Independent technical evaluation, technology stack selection, and build feasibility analysis.", deliverables: ["Architecture specification", "Technology stack memo", "Cost & risk roadmap"], tech: ["System design", "Code review"], timeline: "1–2 weeks" },
  { slug: "maintenance-support", title: "Maintenance & iterative support", blurb: "Reliable maintenance, dependency updates, and feature iteration for deployed systems.", deliverables: ["Bug fixes & patches", "Dependency & security updates", "Performance monitoring"], tech: ["Git", "Monitoring", "Docker"], timeline: "Ongoing" },
  { slug: "mvp-in-weeks", title: "MVP-in-weeks for startups", blurb: "Focused sprints turning an idea into a working, testable product in real users' hands.", deliverables: ["Scoped MVP build", "Bi-weekly working demos", "Production deploy"], tech: ["Next.js / React", "FastAPI / Node", "Supabase / Postgres"], timeline: "4–6 weeks" },
  { slug: "seo-tech-marketing", title: "Technical SEO & performance", blurb: "Lighthouse audits, structured metadata, and Core Web Vitals optimization.", deliverables: ["Lighthouse performance tuning", "Structured JSON-LD schema", "Search index optimization"], tech: ["Lighthouse", "Schema.org", "Next SEO"], timeline: "1–3 weeks" },
];

export const PROCESS = [
  { id: "discover", step: "01", title: "Discovery", river: "Put in the water", desc: "A free first call. We listen, ask blunt questions, and map what you actually need — not what we could sell you.", out: ["Goals + scope note", "Honest feasibility call", "Rough shape + budget band"] },
  { id: "design", step: "02", title: "Design", river: "Read the rapids", desc: "Flows, wireframes and a look that fits. You approve the route before anyone paddles.", out: ["Flows + wireframes", "Hi-fi screens", "Clickable prototype"] },
  { id: "build", step: "03", title: "Build", river: "Paddle hard", desc: "Weekly demos of working software. You see progress in your hands, not in a slide.", out: ["Working builds weekly", "Staging environment", "Straight talk on trade-offs"] },
  { id: "launch", step: "04", title: "Launch", river: "Run the big drop", desc: "Ship day. Monitoring, backups, and a checklist so launch is a high, not a panic.", out: ["Production deploy", "Monitoring + alerts", "Handover docs"] },
  { id: "support", step: "05", title: "Support", river: "Keep the current", desc: "We stay on the water with you: fixes, improvements and honest advice as you grow.", out: ["Response within 24 hours", "Monthly health report", "Roadmap reviews"] },
];

export const TECH_STACK = ["React", "Next.js", "Flutter", "Dart", "TypeScript", "Node.js", "Express.js", "Python", "FastAPI", "PostgreSQL", "MongoDB", "Supabase", "Firebase", "Prisma ORM", "Docker", "Gemini API", "Tailwind CSS", "Three.js", "HTML5 Canvas", "Figma"];

export const FOUNDER = {
  name: "Meet Patel",
  role: "Founder & Full-Stack Developer, Netran",
  college: "SVKM's Dwarkadas J. Sanghvi College of Engineering, Mumbai",
  degree: "B.Tech in Information Technology",
  year: "Undergraduate (2025–present)",
  diploma: "Diploma in Information Technology, S.B.M.P. (94.60% / 9.44 GPA)",
  achievements: [
    "1st Runner-Up at HackOps 2025 (CareerVerse recruitment engine)",
    "Published Research Author at Technoscript 2025 (Communica NGO app)",
  ],
  interests: [
    "Full-stack web & mobile architecture",
    "Applied AI & NLP workflow automation",
    "Clean relational & document database schemas",
    "Product engineering from zero to working software",
    "Open-source collaboration & community tools",
  ],
  intro: [
    "Meet Patel is a software engineer, builder, and the founder of Netran, an independent studio based in Mumbai building web applications, mobile platforms, and AI-assisted software.",
    "Pursuing his B.Tech in IT at D.J. Sanghvi College of Engineering following a 94.6% Diploma from S.B.M.P., his focus is on real implementation craft — shipping tested, reliable systems rather than superficial mockups.",
    "His work spans hackathon-recognized AI portals (CareerVerse), peer-reviewed civic research (Communica), and custom client workflow software (Travel & Visa Operations CRM).",
  ],
  whyNetran: "Netran represents an ambition to build software that matters — turning ideas into clean, maintainable digital products and creating applications that people genuinely rely on.",
  earlyProjects: [
    { name: "Hospital Management System", note: "Python + Tkinter — desktop management architecture", first: true },
    { name: "Blood Donor Management", note: "Database management system" },
    { name: "Courier Management", note: "Logistics tracking system" },
    { name: "E-commerce Storefront", note: "Web application & catalog build" },
    { name: "CareerVerse", note: "AI recruitment portal (HackOps 2025)" },
    { name: "Communica", note: "NGO community platform (Technoscript 2025)" },
  ],
};

export const JOURNAL_POSTS = [
  {
    slug: "names-after-water",
    title: "Product thinking: building software that flows",
    category: "Studio",
    date: "Jan 12, 2026",
    minutes: 5,
    excerpt: "Flow, momentum, and clarity. Why great digital products feel like clear water instead of bureaucratic friction.",
    sections: [
      {
        id: "flow-and-clarity",
        h2: "Flow is the core feature",
        body: "Look at most software tools and you will find either bloated feature lists dressed as enterprise power, or empty marketing copy hiding shallow engineering. True product engineering cuts through both. Software should feel like clear water: it has momentum, moves in an obvious direction, and lets users accomplish their goal without fighting the interface. When we design and build a feature at Netran, we test whether it accelerates the user's flow or slows them down.",
      },
      {
        id: "systems-that-matter",
        h2: "Engineering real utility",
        body: "Whether it is an AI recruitment portal analyzing resumes in seconds (CareerVerse), an NGO coordination tool routing emergency blood donor requests (Communica), or a business CRM turning complex booking inquiries into instant quotes (Travel & Visa Operations CRM), every application exists to solve an operational reality. The bar is simple: does the software eliminate friction, or does it merely add another screen?",
      },
      {
        id: "honest-promises",
        h2: "An honest promise",
        body: "A clean interface and transparent architecture beat pages of corporate jargon every single time. Building technology from Mumbai, we hold every project to the same standard: does the implementation deliver on its promise in production? If the core loop isn't rock-solid, nothing else matters.",
      },
    ],
  },
  {
    slug: "six-week-mvp",
    title: "The focused sprint: from idea to shipped MVP",
    category: "Craft",
    date: "Feb 2, 2026",
    minutes: 6,
    excerpt: "What fits in a tight engineering sprint, what doesn't, and the three rules that make rapid shipping possible.",
    sections: [
      {
        id: "what-fits",
        h2: "What actually fits in a focused build",
        body: "A focused 4-to-6 week sprint is enough time to build one cohesive, end-to-end loop and do it exceptionally well: authenticate, input the primary workload, execute the core transformation, store the state, and deliver a tangible result. It is not enough time for five administrative roles, custom analytics engines, and thirty edge cases. Teams that ship on time are those that fiercely protect the core user loop.",
      },
      {
        id: "the-three-cuts",
        h2: "The three cuts that ensure delivery",
        body: "First cut: features that don't serve the primary user transaction must wait. Second cut: proprietary infrastructure — use battle-tested, proven components (PostgreSQL, Tailwind, Express, Supabase) and spend your engineering hours only on what is unique to your application. Third cut: speculative complexity. Build for the first 500 users today, not theoretical architecture problems you haven't earned yet.",
      },
      {
        id: "the-contract",
        h2: "The contract with reality",
        body: "An MVP is a test of reality: it puts working software into the hands of real people who provide genuine feedback. Every week of a sprint should produce testable builds — not static slide decks or Figma prototypes. If the software cannot be interacted with, it does not yet exist.",
      },
    ],
  },
  {
    slug: "rafting-shipping",
    title: "What real deadlines taught me about shipping software",
    category: "Engineering",
    date: "Mar 8, 2026",
    minutes: 5,
    excerpt: "Scoping under pressure, handling technical debt, and why clean fundamentals always win over frantic last-minute hacks.",
    sections: [
      {
        id: "scoping-under-pressure",
        h2: "Scoping under pressure",
        body: "Whether working through a 36-hour competitive hackathon at HackOps or deploying a client CRM with live operational dependencies, pressure exposes weak architecture immediately. When time is tight, you cannot renegotiate fundamentals. You have to isolate the critical path, lock down your schema, and commit to clean code paths that won't crumble under stress.",
      },
      {
        id: "debugging-signals",
        h2: "Reading the feedback signals",
        body: "Software always provides immediate feedback if you monitor the right indicators — server logs, latency spikes, and where users hesitate in the flow. Instead of guessing, inspect the actual network payloads and database queries. Fast resolution comes from disciplined diagnostics, not frantic guesswork.",
      },
      {
        id: "iterative-momentum",
        h2: "Momentum compounds through iteration",
        body: "Great engineering teams aren't those who write perfect code on the first pass; they are the builders who isolate errors quickly, refactor cleanly, and keep the build moving forward. Every bug caught in staging is a lesson gained for the architecture. Shipping consistently and iterating honestly is how small studios outbuild slower organizations.",
      },
    ],
  },
];

export const VALUES = [
  { title: "We build things people keep.", desc: "Retention and long-term utility are the only metrics that matter." },
  { title: "Bold, never arrogant.", desc: "High technical ambition, direct answers, and zero condescension." },
  { title: "Learn from every iteration.", desc: "Every bug and edge case is data. We refactor and ship better." },
  { title: "Speed through clarity.", desc: "Momentum compounds when specifications are clear and architectures are clean." },
];

export const HONEST_METRICS = [
  { label: "Based in Mumbai", sub: "IST, working worldwide", value: "Mumbai" },
  { label: "Replies within 24 hours", sub: "Direct founder communication", value: "<24h" },
  { label: "Free first consultation", sub: "30 minutes, no pitch deck", value: "₹0" },
];

export const ENGAGEMENT_MODELS = [
  { title: "Fixed scope", best: "A defined product or MVP build", how: "We agree on the specifications, schema, and deliverables up front, then ship in sprints with weekly demos.", price: "Quoted per project" },
  { title: "Collaborative sprint", best: "An expanding product roadmap", how: "Hands-on engineering collaboration working directly with your team, sprint after sprint.", price: "Monthly / sprint rate" },
  { title: "Advisory & maintenance", best: "A live product requiring uptime and iteration", how: "Dedicated hours each month for architectural guidance, dependency updates, and feature enhancements.", price: "Monthly retainer" },
];

export const STATUS_STYLES = {
  Completed: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  Live: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  Prototype: "bg-peri/10 text-peri border-peri/40",
  Beta: "bg-peri/10 text-peri border-peri/40",
  Development: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30",
  Playground: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border-cyan-500/30",
  "Coming soon": "bg-muted/60 dark:bg-white/5 text-muted-foreground border-border",
};

export const TRAIL_BY_PATH = {
  "/": [
    { id: "origin", label: "Origin" },
    { id: "fork", label: "The Fork" },
    { id: "products", label: "Products" },
    { id: "services", label: "Services" },
    { id: "work", label: "Work" },
    { id: "process", label: "Process" },
    { id: "playground", label: "Playground" },
    { id: "meet", label: "Meet" },
    { id: "summit", label: "Summit" },
  ],
  "/products": [{ id: "top", label: "All products" }, { id: "bottom", label: "Waitlist" }],
  "/services": [{ id: "top", label: "Services" }, { id: "models", label: "Engagement" }, { id: "bottom", label: "Start" }],
  "/work": [{ id: "top", label: "Case studies" }, { id: "bottom", label: "Your slot" }],
  "/about": [{ id: "top", label: "The story" }, { id: "values", label: "Values" }, { id: "bottom", label: "Say hi" }],
  "/contact": [{ id: "top", label: "Start" }, { id: "bottom", label: "Send" }],
  "/blog": [{ id: "top", label: "Blog" }],
  "/process": [{ id: "top", label: "Process" }, { id: "models", label: "Engagement" }, { id: "promises", label: "Promises" }, { id: "bottom", label: "Start" }],
  "/careers": [{ id: "top", label: "Why us" }, { id: "internships", label: "Internships" }, { id: "pitch", label: "Pitch" }],
};

export const getTrail = (pathname) => {
  if (TRAIL_BY_PATH[pathname]) return TRAIL_BY_PATH[pathname];
  if (pathname.startsWith("/products/")) return [{ id: "top", label: "Product" }];
  if (pathname.startsWith("/blog/")) return [{ id: "top", label: "Article" }];
  return [];
};
