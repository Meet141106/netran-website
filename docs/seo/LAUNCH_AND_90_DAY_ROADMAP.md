# Netran Studio — Launch & 90-Day SEO Roadmap

## 1. Cloudflare Dashboard Action (`www.netran.in` → `netran.in` 301)
Live `curl` confirmed `https://www.netran.in/` currently returns `HTTP 522`.
In **Cloudflare Dashboard → `netran.in` → Rules → Redirect Rules → Create Rule**:
- **Rule name:** `Redirect www to apex`
- **When incoming requests match:** Custom filter expression → `Hostname` `equals` `www.netran.in`
- **Then:** Dynamic redirect → `concat("https://netran.in", http.request.uri.path)`
- **Status code:** `301` | **Preserve query string:** Checked

## 2. Cloudflare Pages Build Settings
- **Root directory:** `frontend`
- **Build command:** `yarn build` (runs `craco build && node scripts/prerender-routes.mjs && node scripts/generate-sitemap.mjs`)
- **Build output directory:** `build`
- **Environment variables:** `REACT_APP_BACKEND_URL=https://netran-website.onrender.com` (and optionally `REACT_APP_GA4_MEASUREMENT_ID`)

## 3. Google Search Console Checklist (Day 1)
1. Open Google Search Console (`https://netran.in` property).
2. **Sitemaps:** Submit `https://netran.in/sitemap.xml` (`25` canonical URLs).
3. **URL Inspection → Test Live URL → Request Indexing** on:
   - `https://netran.in/`
   - `https://netran.in/services`
   - `https://netran.in/services/ai-product-development`
   - `https://netran.in/locations/mumbai`
   - `https://netran.in/contact`
4. Verify Rich Results Test on `https://netran.in/` (`WebSite`, `Organization`), `/services/ai-product-development` (`Service`, `FAQPage`, `BreadcrumbList`), and `/products/careerverse` (`SoftwareApplication`).

## 4. 90-Day Milestones (Targets, Not Guarantees)
- **Days 1–14:** All 25 canonical URLs indexed with `"Netran Studio"` site name, favicon, and rich snippets replacing `"No information is available for this page."`
- **Days 15–45:** Publish Month 1–2 technical articles from `CONTENT_CALENDAR_90_DAYS.md`; monitor Search Console impressions for `"Netran Studio"` and Mumbai/India service queries.
- **Days 46–90:** Review top-impression queries in GSC, refine service page FAQs/copy based on real query data, and track `contact_form_submit` conversions.
