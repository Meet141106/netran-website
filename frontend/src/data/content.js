export const SITE = {
  name: "netran",
  tagline: "Building AI products from India.",
  email: "contact@netran.in",
  founderEmail: "meet@netran.in",
  handle: "@netranai",
  domain: "netran.in",
  location: "Mumbai, India",
  coords: "18.9220° N, 72.8347° E",
  assets: {
    wordmark: "https://customer-assets-agu9un31.emergentagent.net/job_netran-shards--2gihsmcc/artifacts/550431f650fee76f_netran-logo-no-tm.webp",
    iconN: "https://customer-assets-agu9un31.emergentagent.net/job_netran-shards--2gihsmcc/artifacts/4dee03d8c8d972db_netran-icon-N.png",
    appIcon: "https://customer-assets-agu9un31.emergentagent.net/job_netran-shards--2gihsmcc/artifacts/ccb8694e86a79e26_netran-app-icon-1024.png",
  },
  socials: [
    { label: "X", href: "https://x.com/netranai", icon: "twitter" },
    { label: "Instagram", href: "https://instagram.com/netranai", icon: "instagram" },
    { label: "LinkedIn", href: "https://linkedin.com/company/netranai", icon: "linkedin" },
    { label: "YouTube", href: "https://youtube.com/@netranai", icon: "youtube" },
    { label: "Facebook", href: "https://facebook.com/netranai", icon: "facebook" },
  ],
};

export const NAV_LINKS = [
  { label: "Products", to: "/products", mega: "products" },
  { label: "Services", to: "/services", mega: "services" },
  { label: "Work", to: "/work" },
  { label: "About", to: "/about" },
  { label: "Journal", to: "/journal" },
  { label: "Contact", to: "/contact" },
];

export const PRODUCTS = [
  {
    slug: "rapids",
    name: "Rapids",
    kind: "AI workspace for creators",
    status: "Beta",
    tag: "Sample product",
    desc: "One workspace where creators draft with AI, turn one idea into ten posts, and keep every version in the current. Built for people who publish every week.",
    tech: ["React", "FastAPI", "PostgreSQL", "LLM APIs"],
    vibe: "Draft → repurpose → publish, in one flow.",
    features: [
      "AI-assisted drafting inside the editor",
      "One idea repurposed into posts for every channel",
      "Version history for every draft",
      "Channel presets for tone and length",
      "Weekly publishing calendar",
    ],
    roadmap: [
      { phase: "Now", items: ["Private beta with a small creator cohort", "Draft + repurpose core loop"] },
      { phase: "Next", items: ["Calendar + scheduling", "Team workspaces"] },
      { phase: "Later", items: ["Analytics per channel", "Public launch"] },
    ],
    platforms: ["Web"],
    mock: {
      title: "rapids — draft workspace",
      columns: [
        { label: "Draft", body: "Tuesday's post:\nThe 6-week MVP,\nhonestly…" },
        { label: "Repurpose", body: "X thread: 8 tweets\nLinkedIn: 1 post\nNewsletter: intro" },
        { label: "Schedule", body: "Tue 9:00 — thread\nWed 18:00 — post\nFri 10:00 — mail" },
      ],
    },
  },
  {
    slug: "shardfall",
    name: "Shardfall",
    kind: "Casual mobile game",
    status: "Coming soon",
    tag: "Sample product",
    desc: "A one-thumb arcade run down a river of glass. Dodge the dark shards, catch the glowing ones. Easy to pick up, hard to put down.",
    tech: ["Unity", "C#", "Android / iOS"],
    vibe: "One thumb. Two minutes. Endless runs.",
    features: [
      "One-thumb steering — no tutorial needed",
      "Endless runs with rising river speed",
      "Glowing shards score, dark shards take a life",
      "Three lives per run",
      "Local best score saved on device",
    ],
    roadmap: [
      { phase: "Now", items: ["Core loop prototype", "Playable web build in our playground"] },
      { phase: "Next", items: ["Mobile builds for Android", "Level biomes + skins"] },
      { phase: "Later", items: ["Store release — dates pending", "Daily challenges"] },
    ],
    platforms: ["Web (prototype)", "Android / iOS — planned"],
    mock: {
      title: "shardfall — run view",
      game: true,
    },
  },
  {
    slug: "mintdesk",
    name: "Mintdesk",
    kind: "SaaS for small businesses",
    status: "Live",
    tag: "Sample product",
    desc: "Quotes, invoices and bookings in one small, fast tool. Back-office work that takes minutes instead of evenings.",
    tech: ["Next.js", "Node.js", "PostgreSQL"],
    vibe: "The tiny back office that never sleeps.",
    features: [
      "Quotes that convert to invoices in one click",
      "Booking slots with automatic reminders",
      "Client directory with full history",
      "Payment status tracking",
      "Works fully on mobile",
    ],
    roadmap: [
      { phase: "Now", items: ["Live for early users", "Quotes + invoices stable"] },
      { phase: "Next", items: ["Payment links", "GST-ready invoice formats"] },
      { phase: "Later", items: ["Team seats", "Public API"] },
    ],
    platforms: ["Web", "Mobile web"],
    mock: {
      title: "mintdesk — dashboard",
      dashboard: true,
    },
  },
];

export const CASES = [
  {
    slug: "aurelo",
    name: "Aurelo",
    kind: "Retail booking app MVP",
    tag: "Sample project",
    challenge: "A retail brand was losing walk-ins to phone-call bookings and paper slots. No single place to see the day.",
    approach: "A six-week MVP: React Native app, FastAPI backend, live slot engine, and staff dashboard. Shipped in sprints with weekly demos.",
    result: "Bookings moved from phone calls into the app, and staff got their mornings back. Qualitative result from a sample engagement.",
    tech: ["React Native", "FastAPI", "PostgreSQL"],
    hue: "peri",
  },
  {
    slug: "fleetlens",
    name: "Fleetlens",
    kind: "Logistics dashboard",
    tag: "Sample project",
    challenge: "Fleet data lived in six spreadsheets and three inboxes. Dispatch decisions were gut calls.",
    approach: "A data pipeline pulling every source into one warehouse, with a live dashboard for routes, delays and utilization.",
    result: "Dispatch became a one-screen decision. Fewer calls, fewer surprises. Qualitative result from a sample engagement.",
    tech: ["Python", "Airflow", "React", "TimescaleDB"],
    hue: "indigo",
  },
  {
    slug: "driftrun",
    name: "Driftrun",
    kind: "Game prototype",
    tag: "Sample project",
    challenge: "A publisher wanted to know if a river-run game loop was fun before funding six months of production.",
    approach: "A playable Unity prototype in four weeks: core loop, three level biomes, and a telemetry build for playtests.",
    result: "The loop was tested with real players before anyone committed a rupee. Qualitative result from a sample engagement.",
    tech: ["Unity", "C#", "Playtest telemetry"],
    hue: "glow",
  },
];

export const SERVICES = [
  { slug: "web-development", title: "Web development", blurb: "Fast, modern sites and web apps that load before you blink.", deliverables: ["Responsive web app or site", "CMS or admin as needed", "Analytics + SEO baseline"], tech: ["React", "Next.js", "Node.js"], timeline: "3–8 weeks" },
  { slug: "mobile-apps", title: "Mobile apps", blurb: "Android, iOS or cross-platform apps people keep on their home screen.", deliverables: ["App store–ready builds", "Design system in Figma", "Crash + usage monitoring"], tech: ["React Native", "Flutter", "Swift", "Kotlin"], timeline: "6–12 weeks" },
  { slug: "saas-software", title: "SaaS & custom software", blurb: "Full products from first schema to paying customers.", deliverables: ["Multi-tenant product", "Billing + auth wired", "Deploy + docs"], tech: ["Next.js", "FastAPI", "PostgreSQL"], timeline: "8–16 weeks" },
  { slug: "ai-automation", title: "AI, ML & automation", blurb: "Chatbots, LLM features, agents and automations that do real work.", deliverables: ["Working AI feature or agent", "Eval + guardrail setup", "Cost + latency tuning"], tech: ["OpenAI", "LangChain", "Python", "RAG"], timeline: "2–8 weeks" },
  { slug: "ui-ux", title: "UI/UX & product design", blurb: "Design that earns trust in the first five seconds.", deliverables: ["Flows + wireframes", "Hi-fi UI kit", "Clickable prototype"], tech: ["Figma", "Motion", "Design systems"], timeline: "2–6 weeks" },
  { slug: "game-development", title: "Game development", blurb: "Casual games and playful brand experiences.", deliverables: ["Playable build", "Core loop tuning", "Store assets"], tech: ["Unity", "C#", "WebGL"], timeline: "6–16 weeks" },
  { slug: "cloud-devops", title: "Cloud & DevOps", blurb: "Infrastructure that scales quietly and never wakes you at 3 a.m.", deliverables: ["CI/CD pipelines", "IaC setup", "Monitoring + alerts"], tech: ["AWS", "Docker", "Kubernetes", "Terraform"], timeline: "2–6 weeks" },
  { slug: "cybersecurity", title: "Cybersecurity & audits", blurb: "Audits and hardening before the bad guys write the review.", deliverables: ["Vulnerability report", "Fix plan + patches", "Hardening checklist"], tech: ["OWASP", "Pentest tools"], timeline: "1–3 weeks" },
  { slug: "data-engineering", title: "Data engineering & analytics", blurb: "Pipelines, warehouses and dashboards that make numbers trustworthy.", deliverables: ["Ingestion pipelines", "Warehouse + models", "Live dashboards"], tech: ["Python", "dbt", "Airflow", "BigQuery"], timeline: "3–8 weeks" },
  { slug: "qa-testing", title: "QA & testing", blurb: "Automated tests that let you ship on Friday without fear.", deliverables: ["Test suite + CI gate", "Device coverage matrix", "Bug triage"], tech: ["Playwright", "Pytest", "Detox"], timeline: "1–4 weeks" },
  { slug: "it-consulting", title: "IT consulting & due diligence", blurb: "A second brain before you sign the contract or the check.", deliverables: ["Tech audit report", "Risk + cost map", "Recommendation memo"], tech: ["Architecture review", "Code audit"], timeline: "1–2 weeks" },
  { slug: "maintenance-support", title: "Maintenance & support", blurb: "We keep what we built — and what others built — running well.", deliverables: ["SLA-backed fixes", "Dependency updates", "Monthly health report"], tech: ["Monitoring", "On-call"], timeline: "Ongoing" },
  { slug: "mvp-in-weeks", title: "MVP-in-weeks for startups", blurb: "One focused sprint from idea to a real, shippable product.", deliverables: ["Scoped MVP", "Weekly demos", "Launch checklist"], tech: ["Lean stack of choice"], timeline: "4–6 weeks" },
  { slug: "seo-tech-marketing", title: "SEO & tech marketing support", blurb: "Technical SEO and analytics so the product gets found.", deliverables: ["Technical SEO fixes", "Structured data + sitemaps", "Analytics dashboard"], tech: ["Search Console", "GA4", "Lighthouse"], timeline: "2–4 weeks" },
];

export const PROCESS = [
  { id: "discover", step: "01", title: "Discovery", river: "Put in the water", desc: "A free first call. We listen, ask blunt questions, and map what you actually need — not what we could sell you.", out: ["Goals + scope note", "Honest feasibility call", "Rough shape + budget band"] },
  { id: "design", step: "02", title: "Design", river: "Read the rapids", desc: "Flows, wireframes and a look that fits. You approve the route before anyone paddles.", out: ["Flows + wireframes", "Hi-fi screens", "Clickable prototype"] },
  { id: "build", step: "03", title: "Build", river: "Paddle hard", desc: "Weekly demos of working software. You see progress in your hands, not in a slide.", out: ["Working builds weekly", "Staging environment", "Straight talk on trade-offs"] },
  { id: "launch", step: "04", title: "Launch", river: "Run the big drop", desc: "Ship day. Monitoring, backups, and a checklist so launch is a high, not a panic.", out: ["Production deploy", "Monitoring + alerts", "Handover docs"] },
  { id: "support", step: "05", title: "Support", river: "Keep the current", desc: "We stay on the water with you: fixes, improvements and honest advice as you grow.", out: ["Response within 24 hours", "Monthly health report", "Roadmap reviews"] },
];

export const TECH_STACK = ["React", "Next.js", "React Native", "Flutter", "TypeScript", "Node.js", "Python", "FastAPI", "PostgreSQL", "MongoDB", "Redis", "AWS", "Docker", "Kubernetes", "LangChain", "OpenAI", "Three.js", "Unity", "Figma", "Tailwind CSS"];

export const FOUNDER = {
  name: "Meet Patel",
  role: "Founder & Developer, Netran",
  college: "SVKM's Dwarkadas J. Sanghvi College of Engineering, Mumbai",
  degree: "B.Tech, Information Technology",
  year: "Likely final year — subject to confirmation",
  interests: [
    "Full-stack software development",
    "Artificial Intelligence & AI-powered products",
    "Web and mobile application development",
    "Product engineering",
    "Building practical digital solutions",
  ],
  intro: [
    "Meet Patel is the founder and developer behind Netran, a technology venture focused on building useful digital products, applications and software experiences.",
    "With a background in Information Technology and hands-on experience developing web applications, mobile applications and AI-powered solutions, his approach combines engineering, experimentation and product thinking.",
    "His vision for Netran is to transform ideas into thoughtfully designed, reliable and meaningful technology products.",
  ],
  whyNetran: "NETRAN represents an ambition to build technology that matters — turning ideas into useful products and creating digital experiences that people genuinely value.",
  earlyProjects: [
    { name: "Hospital Management System", note: "Python + Tkinter — an early project", first: true },
    { name: "Blood Donor Management", note: "Management software build" },
    { name: "Courier Management", note: "Logistics tooling build" },
    { name: "E-commerce", note: "Storefront build" },
    { name: "CareerVerse", note: "Careers platform build" },
  ],
  favouriteTrip: "Pending founder confirmation — the rafting stories are coming.",
};

export const JOURNAL_POSTS = [
  {
    slug: "names-after-water",
    title: "Why we name our products after water",
    category: "Studio",
    date: "Jan 12, 2026",
    minutes: 5,
    excerpt: "Rapids, drifts, currents. Water is honest about momentum — it never pretends to be still.",
    sections: [
      {
        id: "water-is-honest",
        h2: "Water is honest",
        body: "Look at most product naming and you'll find either meaninglessness dressed as cleverness, or a wall of corporate syllables. Water doesn't do either. A rapid is a rapid: fast, loud, a little dangerous, over in seconds. A drift is a drift: slow, calm, a place to catch your breath. When we name a product, we want the name to tell you how it should feel to use it.",
      },
      {
        id: "the-roster",
        h2: "Rapids, Drifts, and the rest",
        body: "Rapids, our AI workspace for creators, got its name because the product is about flow — draft, repurpose, publish, all downstream of one idea. Shardfall is a game about dodging what falls from upstream. Mintdesk is the calm eddy where a small business parks its paperwork. The name sets a bar the product has to reach. That bar is useful.",
      },
      {
        id: "a-name-is-a-promise",
        h2: "A name is a promise",
        body: "A name you don't have to explain is a name that does work. 'Building AI products from India' and a wordmark you can read in a glance beats ten paragraphs of mission statement. We hold every product to the same test: does the name make a promise, and does the product keep it? If either fails, one of them changes.",
      },
    ],
  },
  {
    slug: "six-week-mvp",
    title: "The 6-week MVP, honestly",
    category: "Craft",
    date: "Feb 2, 2026",
    minutes: 7,
    excerpt: "What fits in six weeks, what doesn't, and the three cuts that make speed possible.",
    sections: [
      {
        id: "what-fits",
        h2: "What actually fits in six weeks",
        body: "Six weeks is enough for one clear loop done well: sign up, do the core thing, get a result, come back tomorrow. It is not enough for admin panels for five roles, native apps on two stores, or a billing system with seventeen edge cases. The teams that finish are the ones that pick the loop and defend it.",
      },
      {
        id: "the-three-cuts",
        h2: "The three cuts that make speed possible",
        body: "First cut: features that don't serve the core loop go, no matter how nice. Second cut: custom infrastructure — you rent boring, proven pieces and spend your build time on the thing that's actually new. Third cut: pixel-perfect everything. One screen gets to be beautiful; the rest get to be clear. Polish can wait for week seven.",
      },
      {
        id: "the-contract",
        h2: "The contract with yourself",
        body: "An MVP is a promise: this is the smallest honest version of the idea, shipped to real people who will tell you the truth. Every week of the six, you should be able to demo working software — not screenshots, not 'almost there'. If you can't demo it, it doesn't exist. That rule is uncomfortable, and it is the whole method.",
      },
    ],
  },
  {
    slug: "rafting-shipping",
    title: "What rafting taught me about shipping",
    category: "Field notes",
    date: "Mar 8, 2026",
    minutes: 4,
    excerpt: "Pick a line, commit, read the water, paddle. Sounds like launch week.",
    sections: [
      {
        id: "pick-a-line",
        h2: "Pick a line, commit",
        body: "On a river you scout the rapid from above, pick a line, and then you commit. Hesitating in the middle of a rapid is how you flip. Launching a product works the same way: the week before launch is for decisions, launch day is for execution. Renegotiating your own plan mid-launch is the software version of shipping your paddle.",
      },
      {
        id: "read-the-water",
        h2: "Read the water",
        body: "The river tells you what's coming if you know how to look — the V-waves, the eddies, the places where the surface goes quiet. Products have tells too: where users stall, which screen they screenshot, which email gets replied to at midnight. Watch the water, not your reflection in it. Analytics and user replies are the same instrument.",
      },
      {
        id: "flips-are-data",
        h2: "Every flip is data",
        body: "You will flip. The river doesn't care how good your plan was, and neither does the market. What matters is what you do next: get back in the boat, figure out which stroke was wrong, and run the rapid again. The founders who ship are not the ones who never fail — they're the ones whose recovery time keeps shrinking. Ours is down to hours.",
      },
    ],
  },
];

export const VALUES = [
  { title: "We build things people keep.", desc: "Retention is the only applause that matters." },
  { title: "Bold, never arrogant.", desc: "Big swings, straight answers, zero condescension." },
  { title: "Learn from every rapid.", desc: "Every flip is data. We paddle again, better." },
  { title: "Fast is a feature.", desc: "Momentum compounds. We ship, learn, repeat." },
];

export const HONEST_METRICS = [
  { label: "Based in Mumbai", sub: "IST, working worldwide", value: "Mumbai" },
  { label: "Replies within 24 hours", sub: "Usually much faster", value: "<24h" },
  { label: "Free first consultation", sub: "30 minutes, no pitch deck", value: "₹0" },
];

export const ENGAGEMENT_MODELS = [
  { title: "Fixed scope", best: "A defined product or feature", how: "We agree the shape and price up front, then ship to it. Weekly demos, no surprises.", price: "Quoted per project" },
  { title: "Dedicated team", best: "A roadmap that keeps growing", how: "Meet plus chosen collaborators work like your own squad, sprint after sprint.", price: "Monthly, per sprint" },
  { title: "Retainer", best: "A product that's alive and must stay that way", how: "Reserved hours each month for fixes, features and honest advice.", price: "Monthly, reserved hours" },
];

export const STATUS_STYLES = {
  Live: "bg-emerald-400/10 text-emerald-300 border-emerald-400/30",
  Beta: "bg-peri/10 text-peri border-peri/40",
  "Coming soon": "bg-white/5 text-muted-foreground border-border",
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
  "/journal": [{ id: "top", label: "Journal" }],
  "/process": [{ id: "top", label: "Process" }, { id: "models", label: "Engagement" }, { id: "promises", label: "Promises" }, { id: "bottom", label: "Start" }],
  "/careers": [{ id: "top", label: "Why us" }, { id: "roles", label: "Roles" }, { id: "pitch", label: "Pitch" }],
};

export const getTrail = (pathname) => {
  if (TRAIL_BY_PATH[pathname]) return TRAIL_BY_PATH[pathname];
  if (pathname.startsWith("/products/")) return [{ id: "top", label: "Product" }];
  if (pathname.startsWith("/journal/")) return [{ id: "top", label: "Essay" }];
  return [];
};
