import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const buildDir = path.join(rootDir, "build");
const baseHtmlPath = path.join(buildDir, "index.html");

if (!fs.existsSync(baseHtmlPath)) {
  console.error("Missing build/index.html — run craco build first.");
  process.exit(1);
}

const baseHtml = fs.readFileSync(baseHtmlPath, "utf8");
const SITE_URL = "https://netran.in";

const ROUTES = [
  {
    path: "/",
    title: "Netran Studio — AI Products, Web & Mobile Software Development",
    description:
      "Netran Studio builds AI products, custom web & mobile apps, SaaS platforms, and workflow automation from Mumbai, India for clients worldwide.",
    h1: "Building AI products, web apps, and custom software from India.",
    lead: "Netran Studio is an independent product and software engineering studio in Mumbai, India. We design and ship AI workflows, React & Next.js web applications, Flutter mobile apps, and custom SaaS platforms.",
    bullets: [
      "AI Product Development: LLM integrations, RAG pipelines, and workflow automation.",
      "Custom Software & SaaS: Full-stack applications with clean schemas and full IP ownership.",
      "Web & Mobile Apps: Fast React/Next.js web apps and cross-platform Flutter & React Native apps.",
      "Direct senior engineering: Replies within 24 hours and a free 30-minute consultation.",
    ],
  },
  {
    path: "/services",
    title: "Web, Mobile & AI Software Development Services — Netran Studio",
    description:
      "Custom software, React & Next.js web apps, Flutter mobile apps, SaaS platforms, and AI automation engineered in Mumbai, India.",
    h1: "A tech partner for everything — Web, Mobile, SaaS & AI.",
    lead: "Engineering capabilities under one roof, led by six core offerings in AI product development, AI workflow automation, custom software, web apps, mobile apps, and startup MVPs.",
    bullets: [
      "AI Product Development (/services/ai-product-development)",
      "AI Workflow Automation (/services/ai-workflow-automation)",
      "Custom Software Development (/services/custom-software-development)",
      "Web App Development (/services/web-development)",
      "Mobile App Development (/services/mobile-app-development)",
      "Startup MVP Development (/services/mvp-development)",
    ],
  },
  {
    path: "/services/ai-product-development",
    title: "AI Product Development Company in India — Netran Studio",
    description:
      "Production LLM products, RAG pipelines, and custom AI applications engineered in Mumbai, India for startups and teams worldwide.",
    h1: "AI products built for real users.",
    lead: "From scoped LLM assistants to full-stack AI applications, Netran Studio engineers reliable AI products with structured outputs, guardrails, latency tuning, and predictable API costs.",
    bullets: [
      "Working AI application or multi-step LLM feature (2–6 weeks)",
      "RAG retrieval, prompt engineering, and safety guardrails",
      "Proof: CareerVerse (/products/careerverse) & Communica (/products/communica)",
    ],
  },
  {
    path: "/services/ai-workflow-automation",
    title: "AI Workflow & Business Automation Agency — Netran Studio",
    description:
      "Automate repetitive lead routing, email triage, document parsing, and internal operations with reliable AI agents and webhook pipelines.",
    h1: "Automate the work slowing teams down.",
    lead: "We connect your CRM, email, spreadsheets, and databases with deterministic Python APIs and AI extraction so manual operations run automatically.",
    bullets: [
      "End-to-end automated workflow & webhook orchestration (2–5 weeks)",
      "Idempotent retries, rate-limit pacing, and failure alerts",
      "Proof: Operations CRM (/products/operations-crm) & Communica (/products/communica)",
    ],
  },
  {
    path: "/services/custom-software-development",
    title: "Custom Software & SaaS Development — Netran Studio",
    description:
      "Full-stack custom software, internal operations tools, and multi-tenant SaaS platforms engineered with clean architecture and full IP ownership.",
    h1: "Software shaped around your ops.",
    lead: "We replace brittle spreadsheets and manual handoffs with fast, maintainable web software—role-based access, clean database schemas, and full IP handover.",
    bullets: [
      "Full-stack application & relational/document schema design (6–14 weeks)",
      "Role-based authentication, audit logs, and admin dashboards",
      "Proof: Operations CRM (/products/operations-crm) & CareerVerse (/products/careerverse)",
    ],
  },
  {
    path: "/services/web-development",
    title: "Web Application & Frontend Development — Netran Studio",
    description:
      "High-performance React and Next.js web applications, marketing sites, and technical SEO foundations engineered in Mumbai, India.",
    h1: "Fast web apps that rank & convert.",
    lead: "Responsive React and Next.js web applications built for Core Web Vitals, accessibility, semantic HTML, and crisp interaction across desktop and mobile.",
    bullets: [
      "Responsive React or Next.js frontend architecture (3–8 weeks)",
      "Technical SEO metadata, structured data, and sitemap setup",
      "Proof: Shardfall (/products/shardfall) & CareerVerse (/products/careerverse)",
    ],
  },
  {
    path: "/services/mobile-app-development",
    title: "Cross-Platform Mobile App Development — Netran Studio",
    description:
      "Android and iOS mobile apps built with Flutter and React Native—smooth interactions, offline-ready caching, and clean backend APIs.",
    h1: "Android & iOS from one codebase.",
    lead: "Cross-platform mobile applications engineered for smooth 60fps interactions, reliable offline/cache handling, and unified backend APIs.",
    bullets: [
      "Cross-platform Android & iOS builds (6–12 weeks)",
      "Design system & responsive mobile UI kit in Figma",
      "Proof: Communica (/products/communica) & Operations CRM (/products/operations-crm)",
    ],
  },
  {
    path: "/services/mvp-development",
    title: "Startup MVP Development Studio (4–6 Weeks) — Netran Studio",
    description:
      "Go from idea to a live, testable software MVP in 4–6 weeks. Fixed-scope engineering from Mumbai for founders in India and worldwide.",
    h1: "Ship a real MVP in four to six weeks.",
    lead: "Focused sprints turning a founder's core hypothesis into a live, testable product in real users' hands—without bloated agencies or six-month delays.",
    bullets: [
      "Scoped core workflow shipped in 4–6 weeks",
      "Read our playbook: The Six-Week MVP (/blog/six-week-mvp)",
      "Proof: CareerVerse (/products/careerverse) & Operations CRM (/products/operations-crm)",
    ],
  },
  {
    path: "/products",
    title: "AI Products Built by Netran Studio — CareerVerse, Communica, Operations CRM & Shardfall",
    description:
      "Explore products built inside Netran Studio: CareerVerse (AI career platform), Communica (AI communication tool), Operations CRM, and Shardfall.",
    h1: "Products built inside Netran Studio.",
    lead: "Alongside client engineering, Netran Studio builds and ships original software products in AI, operations, and interactive web experiences.",
    bullets: [
      "CareerVerse — AI career readiness & interview platform",
      "Communica — AI communication practice & feedback",
      "Operations CRM — Streamlined client & workflow management",
      "Shardfall — Interactive browser game prototype",
    ],
  },
  {
    path: "/products/careerverse",
    title: "CareerVerse — AI Career Platform by Netran Studio",
    description: "CareerVerse helps students and early-career professionals prepare with structured AI feedback and practical workflows.",
    h1: "CareerVerse",
    lead: "An AI-assisted career preparation product built by Netran Studio in Mumbai, India.",
    bullets: ["Structured resume & interview preparation", "Clean web experience built with React & Python"],
  },
  {
    path: "/products/communica",
    title: "Communica — AI Communication Tool by Netran Studio",
    description: "Communica helps teams and learners practice clear, confident communication with structured AI feedback.",
    h1: "Communica",
    lead: "An AI communication and fluency product engineered by Netran Studio.",
    bullets: ["Interactive speaking & writing practice", "Actionable feedback with low-latency AI pipelines"],
  },
  {
    path: "/products/operations-crm",
    title: "Operations CRM — Workflow Software by Netran Studio",
    description: "Operations CRM replaces scattered spreadsheets with a focused pipeline for leads, client work, and internal operations.",
    h1: "Operations CRM",
    lead: "Lightweight operational CRM software designed and built by Netran Studio.",
    bullets: ["Unified enquiry, status, and notes tracking", "CSV exports and role-protected admin controls"],
  },
  {
    path: "/products/shardfall",
    title: "Shardfall — Browser Game Prototype by Netran Studio",
    description: "Shardfall is an interactive HTML5 Canvas and WebGL browser game prototype crafted by Netran Studio.",
    h1: "Shardfall",
    lead: "A fast, responsive browser game experiment built with HTML5 Canvas and JavaScript.",
    bullets: ["60fps canvas gameplay", "Responsive desktop & touch controls"],
  },
  {
    path: "/work",
    title: "Selected Work & Case Studies — Netran Studio",
    description:
      "Explore shipped products and engineering case studies from Netran Studio in Mumbai, India—spanning AI products, custom CRM software, and web platforms.",
    h1: "Selected work from Netran Studio.",
    lead: "Real software products and engineering builds—no invented client logos or fabricated vanity numbers.",
    bullets: [
      "Operations CRM — Custom pipeline & workflow engineering",
      "CareerVerse — AI career preparation platform",
      "Communica — AI communication training product",
    ],
  },
  {
    path: "/process",
    title: "Engineering Process, Engagement Models & Pricing — Netran Studio",
    description:
      "See how Netran Studio runs software projects: five clear delivery stations, fixed-scope or retainer models, NDA protection, and full IP ownership.",
    h1: "How a Netran Studio project runs.",
    lead: "Five transparent stations from discovery call to production launch—with flat scoping, weekly demos, and your IP staying 100% yours.",
    bullets: [
      "Free 30-minute first consultation",
      "Replies within 24 hours",
      "Your IP & source code stay yours",
    ],
  },
  {
    path: "/about",
    title: "About Netran Studio — Meet Patel & Engineering Studio in Mumbai, India",
    description:
      "Netran Studio is an independent AI and software development studio founded by Meet Patel in Mumbai, India, serving startups and businesses worldwide.",
    h1: "About Netran Studio.",
    lead: "Founded by Meet Patel in Mumbai, India. We build AI products, web & mobile applications, and custom software with direct senior accountability.",
    bullets: [
      "Location: Mumbai, India (serving Indian and international clients)",
      "Direct contact: contact@netran.in",
    ],
  },
  {
    path: "/blog",
    title: "Journal & Engineering Notes — Netran Studio",
    description:
      "Notes on building AI products, shipping MVPs in weeks, and software engineering lessons from Netran Studio in Mumbai.",
    h1: "The Netran Studio Journal.",
    lead: "Practical essays on product architecture, rapid MVP delivery, and building software from India.",
    bullets: [
      "Names After Water (/blog/names-after-water)",
      "The Six-Week MVP (/blog/six-week-mvp)",
      "Rafting & Shipping (/blog/rafting-shipping)",
    ],
  },
  {
    path: "/blog/names-after-water",
    title: "Names After Water — Netran Studio Journal",
    description: "Why Netran Studio names its products and metaphors after rivers, currents, and clarity.",
    h1: "Names After Water",
    lead: "An essay from Netran Studio on naming, clarity, and momentum in software engineering.",
    bullets: ["Published by Netran Studio, Mumbai, India"],
  },
  {
    path: "/blog/six-week-mvp",
    title: "The Six-Week MVP — Netran Studio Journal",
    description: "How Netran Studio scopes, designs, and ships testable software MVPs in four to six weeks.",
    h1: "The Six-Week MVP",
    lead: "Practical lessons on cutting scope without cutting quality.",
    bullets: ["Published by Netran Studio, Mumbai, India"],
  },
  {
    path: "/blog/rafting-shipping",
    title: "Rafting & Shipping — Netran Studio Journal",
    description: "Lessons from white-water rafting applied to shipping software products under real constraints.",
    h1: "Rafting & Shipping",
    lead: "Reading the river, keeping cadence, and shipping production software.",
    bullets: ["Published by Netran Studio, Mumbai, India"],
  },
  {
    path: "/contact",
    title: "Contact Netran Studio — Start a Web, Mobile or AI Project",
    description:
      "Start a project with Netran Studio in Mumbai, India. Book a free 30-minute consultation or email contact@netran.in directly.",
    h1: "Start the run — Contact Netran Studio.",
    lead: "Five quick questions or a direct email to contact@netran.in. Free first 30-minute consultation and replies within 24 hours.",
    bullets: [
      "Email: contact@netran.in",
      "Free 30-minute consultation · Replies within 24 hours",
    ],
  },
  {
    path: "/careers",
    title: "Collaborate & Careers — Netran Studio",
    description: "Collaborate with Netran Studio on engineering, AI, and product design projects.",
    h1: "Collaborate with Netran Studio.",
    lead: "Send a short pitch and portfolio link—we review every note directly.",
    bullets: ["Contact: contact@netran.in"],
  },
  {
    path: "/locations/mumbai",
    title: "AI & Software Development Studio in Mumbai, India — Netran Studio",
    description:
      "Netran Studio is an engineering studio in Mumbai, India building AI products, custom software, web & mobile apps for Indian and global teams.",
    h1: "Engineered in Mumbai. Built for global teams.",
    lead: "Netran Studio operates from Mumbai, Maharashtra, India—serving startups and businesses across India, the US, UK, Europe, and MENA.",
    bullets: [
      "Mumbai engineering base · +91 8369201414 · contact@netran.in",
      "Core services: AI Product Development, AI Workflow Automation, Custom Software, Web, Mobile & Startup MVPs",
    ],
  },
  {
    path: "/privacy",
    title: "Privacy Policy — Netran Studio",
    description: "Privacy policy for Netran Studio (https://netran.in).",
    h1: "Privacy Policy",
    lead: "How Netran Studio handles contact enquiries and newsletter subscriptions.",
    bullets: ["Contact: contact@netran.in"],
  },
  {
    path: "/terms",
    title: "Terms of Use — Netran Studio",
    description: "Terms of use for Netran Studio (https://netran.in).",
    h1: "Terms of Use",
    lead: "Terms governing use of the Netran Studio website and services.",
    bullets: ["Contact: contact@netran.in"],
  },
];

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildRouteSchemas(route) {
  if (route.path === "/") return "";
  const schemas = [];

  // BreadcrumbList for all inner routes
  const parts = route.path.split("/").filter(Boolean);
  const items = [{ "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` }];
  let acc = "";
  parts.forEach((seg, idx) => {
    acc += `/${seg}`;
    const label = idx === parts.length - 1 ? route.h1 : seg.charAt(0).toUpperCase() + seg.slice(1);
    items.push({
      "@type": "ListItem",
      position: idx + 2,
      name: label,
      item: `${SITE_URL}${acc}`,
    });
  });
  schemas.push({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items,
  });

  // SoftwareApplication for /products/:slug
  if (route.path.startsWith("/products/")) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: route.h1,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      url: `${SITE_URL}${route.path}`,
      description: route.description,
      author: { "@type": "Organization", name: "Netran Studio", url: `${SITE_URL}/` },
    });
  }

  // BlogPosting for /blog/:slug
  if (route.path.startsWith("/blog/")) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: route.h1,
      description: route.description,
      url: `${SITE_URL}${route.path}`,
      author: { "@type": "Person", name: "Meet Patel" },
      publisher: { "@type": "Organization", name: "Netran Studio", url: `${SITE_URL}/` },
    });
  }

  return schemas.map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join("");
}

function renderStaticBody(route) {
  const navLinks = [
    ["Home", "/"],
    ["Services", "/services"],
    ["AI Products", "/services/ai-product-development"],
    ["AI Automation", "/services/ai-workflow-automation"],
    ["Custom Software", "/services/custom-software-development"],
    ["Web Dev", "/services/web-development"],
    ["Mobile Apps", "/services/mobile-app-development"],
    ["Startup MVP", "/services/mvp-development"],
    ["Products", "/products"],
    ["Work", "/work"],
    ["Process", "/process"],
    ["About", "/about"],
    ["Blog", "/blog"],
    ["Mumbai", "/locations/mumbai"],
    ["Contact", "/contact"],
  ]
    .map(([label, href]) => `<a href="${href}">${esc(label)}</a>`)
    .join(" · ");

  const listHtml = route.bullets.map((b) => `<li>${esc(b)}</li>`).join("");

  return `<div id="root"><header><nav aria-label="Primary">${navLinks}</nav></header><main><h1>${esc(route.h1)}</h1><p>${esc(route.lead)}</p><ul>${listHtml}</ul></main><footer><p>Netran Studio — Mumbai, India · <a href="tel:+918369201414">+91 8369201414</a> · <a href="mailto:contact@netran.in">contact@netran.in</a></p></footer></div>`;
}

for (const route of ROUTES) {
  const canonical = `${SITE_URL}${route.path === "/" ? "/" : route.path}`;
  let html = baseHtml;

  html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(route.title)}</title>`);
  html = html.replace(
    /<meta name="description" content="[^"]*"\s*\/>/,
    `<meta name="description" content="${esc(route.description)}" />`
  );
  html = html.replace(
    /<link rel="canonical" href="[^"]*"\s*\/>/,
    `<link rel="canonical" href="${esc(canonical)}" />`
  );
  html = html.replace(
    /<meta property="og:title" content="[^"]*"\s*\/>/,
    `<meta property="og:title" content="${esc(route.title)}" />`
  );
  html = html.replace(
    /<meta property="og:description" content="[^"]*"\s*\/>/,
    `<meta property="og:description" content="${esc(route.description)}" />`
  );
  html = html.replace(
    /<meta property="og:url" content="[^"]*"\s*\/>/,
    `<meta property="og:url" content="${esc(canonical)}" />`
  );
  html = html.replace(
    /<meta name="twitter:title" content="[^"]*"\s*\/>/,
    `<meta name="twitter:title" content="${esc(route.title)}" />`
  );
  html = html.replace(
    /<meta name="twitter:description" content="[^"]*"\s*\/>/,
    `<meta name="twitter:description" content="${esc(route.description)}" />`
  );

  const extraSchemas = buildRouteSchemas(route);
  if (extraSchemas) {
    html = html.replace("</head>", `${extraSchemas}</head>`);
  }

  html = html.replace('<div id="root"></div>', renderStaticBody(route));

  if (route.path === "/") {
    fs.writeFileSync(baseHtmlPath, html, "utf8");
  } else {
    const outDir = path.join(buildDir, route.path.slice(1));
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, "index.html"), html, "utf8");
  }
}

// Generate noindex SPA shells for /admin and /admin/login so direct loads return HTTP 200 when 404.html is present
for (const adminPath of ["admin", "admin/login"]) {
  const adminHtml = baseHtml
    .replace(/<title>[^<]*<\/title>/, "<title>Admin — Netran Studio</title>")
    .replace(/<meta name="robots" content="[^"]*"\s*\/>/, '<meta name="robots" content="noindex, nofollow" />')
    .replace(/<link rel="canonical" href="[^"]*"\s*\/>/, "");
  const adminDir = path.join(buildDir, adminPath);
  fs.mkdirSync(adminDir, { recursive: true });
  fs.writeFileSync(path.join(adminDir, "index.html"), adminHtml, "utf8");
}

// Generate real 404.html with noindex for Cloudflare Pages so unknown URLs return HTTP 404
let notFoundHtml = baseHtml
  .replace(/<title>[^<]*<\/title>/, "<title>404 — Page Not Found | Netran Studio</title>")
  .replace(/<meta name="robots" content="[^"]*"\s*\/>/, '<meta name="robots" content="noindex, nofollow" />')
  .replace(/<link rel="canonical" href="[^"]*"\s*\/>/, "")
  .replace(
    '<div id="root"></div>',
    '<div id="root"><main><h1>404 — Page Not Found</h1><p>This route does not exist on Netran Studio.</p><p><a href="/">Return to Netran Studio home</a></p></main></div>'
  );
fs.writeFileSync(path.join(buildDir, "404.html"), notFoundHtml, "utf8");

console.log(`Prerendered ${ROUTES.length} static routes + 404.html into build/.`);
