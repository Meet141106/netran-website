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
    lead: "Fourteen engineering and design capabilities under one roof, led by core offerings in AI product development, custom software, web apps, mobile apps, and product design.",
    bullets: [
      "AI Product Development (/services/ai-product-development)",
      "Custom Software Development (/services/custom-software-development)",
      "Web Development (/services/web-development)",
      "Mobile App Development (/services/mobile-app-development)",
      "Product Design UI/UX (/services/product-design)",
    ],
  },
  {
    path: "/services/ai-product-development",
    title: "AI Product Development Services in India — Netran Studio",
    description:
      "Production LLM workflows, AI agents, RAG pipelines, and intelligent automation built in Mumbai, India for startups and teams worldwide.",
    h1: "AI products built for real users.",
    lead: "From scoped LLM assistants to automated document and support workflows, Netran Studio engineers reliable AI features with guardrails, latency tuning, and predictable API costs.",
    bullets: [
      "Working AI feature or multi-step agent pipeline (2–6 weeks)",
      "Prompt engineering, structured outputs, and safety guardrails",
      "Tech stack: Python, FastAPI, OpenAI, Gemini API, LangChain, React",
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
      "Tech stack: React, Next.js, FastAPI, Node.js, PostgreSQL, MongoDB",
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
      "Core Web Vitals optimization (LCP, CLS, INP)",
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
      "Tech stack: Flutter, React Native, Dart, TypeScript, FastAPI",
    ],
  },
  {
    path: "/services/product-design",
    title: "UI/UX & Product Design Studio — Netran Studio",
    description:
      "User flows, Figma design systems, and interactive prototypes designed to make complex software clear and intuitive.",
    h1: "Interfaces that get out of the way.",
    lead: "Practical UI/UX design focused on user clarity, accessible contrast in light and dark themes, and reusable component systems ready for engineering.",
    bullets: [
      "User journey mapping & tokenized Figma design system (2–5 weeks)",
      "Interactive clickable prototypes & responsive breakpoint layouts",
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

function buildBreadcrumbLd(route) {
  if (route.path === "/") return "";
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
  const ld = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items,
  };
  return `<script type="application/ld+json">${JSON.stringify(ld)}</script>`;
}

function renderStaticBody(route) {
  const navLinks = [
    ["Home", "/"],
    ["Services", "/services"],
    ["AI Products", "/services/ai-product-development"],
    ["Custom Software", "/services/custom-software-development"],
    ["Web Dev", "/services/web-development"],
    ["Mobile Apps", "/services/mobile-app-development"],
    ["Product Design", "/services/product-design"],
    ["Products", "/products"],
    ["Work", "/work"],
    ["Process", "/process"],
    ["About", "/about"],
    ["Journal", "/blog"],
    ["Contact", "/contact"],
  ]
    .map(([label, href]) => `<a href="${href}">${esc(label)}</a>`)
    .join(" · ");

  const listHtml = route.bullets.map((b) => `<li>${esc(b)}</li>`).join("");

  return `<div id="root"><header><nav aria-label="Primary">${navLinks}</nav></header><main><h1>${esc(route.h1)}</h1><p>${esc(route.lead)}</p><ul>${listHtml}</ul></main><footer><p>Netran Studio — Mumbai, India · <a href="mailto:contact@netran.in">contact@netran.in</a></p></footer></div>`;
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

  const breadcrumbLd = buildBreadcrumbLd(route);
  if (breadcrumbLd) {
    html = html.replace("</head>", `${breadcrumbLd}</head>`);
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

console.log(`Prerendered ${ROUTES.length} static routes into build/.`);
