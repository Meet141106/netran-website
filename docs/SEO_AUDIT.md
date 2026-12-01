# Netran Studio — Technical SEO Audit (`https://netran.in`)

**Audit Date:** 2026-12-01  
**Target Domain:** `https://netran.in` (Cloudflare Pages)  
**Repository:** `Meet141106/netran-website` (`main` @ `effdd66`)

---

## 1. Live `curl` Diagnostic Findings

| Endpoint | HTTP Status | Findings |
|---|---|---|
| `https://netran.in/robots.txt` | `200 OK` | `Allow: /`, `Disallow: /admin`, `/admin/`, `/api/`, `Sitemap: https://netran.in/sitemap.xml`. No `X-Robots-Tag: noindex`. |
| `https://www.netran.in/` | **`523` (Origin Unreachable)** | **Broken:** `www.netran.in` does not `301` redirect to `https://netran.in/`. Requires Cloudflare Redirect Rule / Pages custom domain binding. |
| `https://netran.in/sitemap.xml` | `200 OK` | Valid XML (`3,024` bytes), currently missing `/services/*` sub-pages. |
| `https://netran.in/` (Googlebot UA) | `200 OK` | Served by Cloudflare Pages. Raw HTML contains `<div id="root"></div>` with **zero body text, zero `<h1>`, and zero `<nav>` links** before JS execution. |

---

## 2. Root Cause of `"No information is available for this page."`

1. **Empty Client-Side SPA Shell:** Raw HTML served to Googlebot is `<div id="root"></div>`. When Googlebot defers JS rendering or hits rendering limits, it indexes an empty document, causing `"No information is available for this page."` and a bare-URL title.
2. **Hardcoded Root Canonical & Identical Metadata Across All Routes:** `frontend/public/index.html` hardcodes `<link rel="canonical" href="https://netran.in/" />` and the homepage `<title>`/`<meta name="description">`. Before JS runs, every inner route (`/about`, `/services`, `/work`, `/process`, `/contact`, `/products/*`, `/blog/*`) emits a canonical pointing to `/`, encouraging Google to deduplicate/drop inner pages.
3. **Weak Brand / Entity Signals:** `og:site_name` is `"Netran"` instead of `"Netran Studio"`; `index.html` lacks `WebSite` JSON-LD and `sameAs` links to verified profiles (`https://github.com/Meet141106`, `https://www.linkedin.com/in/meetpatel14/`).
4. **Single Monolithic Services Page:** `/services` has no dedicated `/services/*` landing pages for core offerings (AI Product Development, Custom Software Development, Web Development, Mobile App Development, Product Design).
5. **No Build-Time Prerendering (SSG):** `craco build` outputs a single `build/index.html` rather than per-route static `build/<route>/index.html` files.

---

## 3. Remediation Plan

1. Upgrade `public/index.html` (`og:site_name="Netran Studio"`, `@graph` with `WebSite` + `Organization` + `sameAs`).
2. Add 5 dedicated `/services/:slug` pages with unique metadata, `BreadcrumbList` JSON-LD, and contextual internal links.
3. Add build-time static prerendering (`frontend/scripts/prerender-routes.mjs`) + dynamic sitemap generation (`frontend/scripts/generate-sitemap.mjs`) so every public route in `frontend/build/<route>/index.html` ships unique `<title>`, `<meta name="description">`, `<link rel="canonical">`, `<h1>`, `<nav>`, and crawlable body HTML before JS runs.
4. Audit images (`width`, `height`, `loading="lazy"`, descriptive `alt`) and font `display=swap` for Core Web Vitals.
5. Configure `https://www.netran.in/*` → `https://netran.in/$1` (`301`) in Cloudflare Dashboard.
