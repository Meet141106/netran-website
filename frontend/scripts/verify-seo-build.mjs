import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const buildDir = path.join(rootDir, "build");

const failures = [];
const assert = (cond, msg) => {
  if (!cond) failures.push(msg);
};

// 1. Required static files
for (const file of ["sitemap.xml", "robots.txt", "404.html", "og-image.png", "favicon-48x48.png", "favicon.ico"]) {
  assert(fs.existsSync(path.join(buildDir, file)), `Missing build/${file}`);
}

// 2. Parse sitemap.xml URLs
const sitemapXml = fs.readFileSync(path.join(buildDir, "sitemap.xml"), "utf8");
const sitemapPaths = [...sitemapXml.matchAll(/<loc>https:\/\/netran\.in([^<]*)<\/loc>/g)].map((m) => m[1] || "/");
assert(sitemapPaths.length >= 25, `Expected >= 25 sitemap URLs, got ${sitemapPaths.length}`);

const knownPaths = new Set(sitemapPaths);
const titles = new Map();
const descs = new Map();

for (const routePath of sitemapPaths) {
  const htmlPath =
    routePath === "/"
      ? path.join(buildDir, "index.html")
      : path.join(buildDir, routePath.slice(1), "index.html");

  if (!fs.existsSync(htmlPath)) {
    failures.push(`Missing prerendered HTML for ${routePath} at ${htmlPath}`);
    continue;
  }

  const html = fs.readFileSync(htmlPath, "utf8");
  const titleM = html.match(/<title>([^<]+)<\/title>/);
  const descM = html.match(/<meta name="description" content="([^"]+)"\s*\/?>/);
  const canonM = html.match(/<link rel="canonical" href="([^"]+)"\s*\/?>/);
  const h1M = html.match(/<h1>([^<]+)<\/h1>/);

  assert(Boolean(titleM && titleM[1].trim()), `${routePath}: missing or empty <title>`);
  assert(Boolean(descM && descM[1].trim()), `${routePath}: missing or empty meta description`);
  assert(Boolean(h1M && h1M[1].trim()), `${routePath}: missing or empty <h1>`);

  const expectedCanon = `https://netran.in${routePath === "/" ? "/" : routePath}`;
  assert(canonM && canonM[1] === expectedCanon, `${routePath}: canonical=${canonM?.[1]} != ${expectedCanon}`);

  if (titleM) {
    assert(!titles.has(titleM[1]), `${routePath}: duplicate <title> also used on ${titles.get(titleM[1])}`);
    titles.set(titleM[1], routePath);
  }
  if (descM) {
    assert(!descs.has(descM[1]), `${routePath}: duplicate meta description also used on ${descs.get(descM[1])}`);
    descs.set(descM[1], routePath);
  }

  assert(html.includes('property="og:site_name" content="Netran Studio"'), `${routePath}: missing og:site_name=Netran Studio`);
  assert(html.includes('property="og:image" content="https://netran.in/og-image.png"'), `${routePath}: missing og:image=https://netran.in/og-image.png`);
  assert(html.includes("<nav "), `${routePath}: missing <nav> links`);

  // Validate all JSON-LD blocks
  const ldBlocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert(ldBlocks.length >= 1, `${routePath}: missing JSON-LD`);
  for (const [, raw] of ldBlocks) {
    try {
      JSON.parse(raw);
    } catch (e) {
      failures.push(`${routePath}: invalid JSON-LD (${e.message})`);
    }
  }

  // Validate internal <a href="/..."> links
  for (const [, href] of html.matchAll(/<a href="(\/[^"#?]*)"/g)) {
    if (href.startsWith("/assets/") || href.startsWith("/static/")) continue;
    assert(knownPaths.has(href), `${routePath}: broken internal link ${href}`);
  }
}

// 3. Check 404.html has noindex
const notFoundHtml = fs.readFileSync(path.join(buildDir, "404.html"), "utf8");
assert(notFoundHtml.includes("noindex"), "build/404.html missing noindex directive");

if (failures.length > 0) {
  console.error(`SEO BUILD VERIFICATION FAILED (${failures.length} issues):`);
  for (const f of failures) console.error(" -", f);
  process.exit(1);
}

console.log(`PASS: Verified ${sitemapPaths.length} prerendered routes, JSON-LD schemas, canonicals, OG tags, 404.html, and internal links (0 failures).`);
