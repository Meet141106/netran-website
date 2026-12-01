import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const contentPath = path.join(rootDir, "src", "data", "content.js");
const sitemapOut = path.join(rootDir, "public", "sitemap.xml");

const contentText = fs.readFileSync(contentPath, "utf8");

function extractSlugs(sectionName, nextSectionName) {
  const start = contentText.indexOf(`export const ${sectionName}`);
  const end = nextSectionName
    ? contentText.indexOf(`export const ${nextSectionName}`, start)
    : contentText.length;
  const slice = contentText.slice(start, end);
  return [...slice.matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]);
}

const productSlugs = extractSlugs("PRODUCTS", "CASES");
const blogSlugs = extractSlugs("JOURNAL_POSTS", "VALUES");

const staticRoutes = [
  { path: "/", priority: "1.0", changefreq: "weekly" },
  { path: "/services", priority: "0.9", changefreq: "monthly" },
  { path: "/products", priority: "0.9", changefreq: "weekly" },
  { path: "/work", priority: "0.9", changefreq: "monthly" },
  { path: "/process", priority: "0.8", changefreq: "monthly" },
  { path: "/about", priority: "0.8", changefreq: "monthly" },
  { path: "/blog", priority: "0.8", changefreq: "weekly" },
  { path: "/contact", priority: "0.8", changefreq: "monthly" },
  { path: "/careers", priority: "0.6", changefreq: "monthly" },
  { path: "/locations/mumbai", priority: "0.8", changefreq: "monthly" },
  { path: "/privacy", priority: "0.3", changefreq: "yearly" },
  { path: "/terms", priority: "0.3", changefreq: "yearly" },
];

const serviceSlugs = [
  "ai-product-development",
  "ai-workflow-automation",
  "custom-software-development",
  "web-development",
  "mobile-app-development",
  "mvp-development",
];

const dynamicRoutes = [
  ...serviceSlugs.map((s) => ({
    path: `/services/${s}`,
    priority: "0.85",
    changefreq: "monthly",
  })),
  ...productSlugs.map((s) => ({
    path: `/products/${s}`,
    priority: "0.8",
    changefreq: "monthly",
  })),
  ...blogSlugs.map((s) => ({
    path: `/blog/${s}`,
    priority: "0.7",
    changefreq: "monthly",
  })),
];

const allRoutes = [...staticRoutes, ...dynamicRoutes];
const today = new Date().toISOString().slice(0, 10);

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...allRoutes.map(
    (r) =>
      `  <url>\n    <loc>https://netran.in${r.path}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${r.changefreq}</changefreq>\n    <priority>${r.priority}</priority>\n  </url>`
  ),
  "</urlset>",
  "",
].join("\n");

fs.writeFileSync(sitemapOut, xml, "utf8");
const buildDir = path.join(rootDir, "build");
if (fs.existsSync(buildDir)) {
  fs.writeFileSync(path.join(buildDir, "sitemap.xml"), xml, "utf8");
}
console.log(`Generated sitemap.xml with ${allRoutes.length} URLs.`);
