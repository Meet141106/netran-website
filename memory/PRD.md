# Netran — PRD

## Original problem statement
Build the complete website for NETRAN (netran.in): a fully dynamic, motion-heavy site for a Mumbai studio by founder Meet (student builder). Within 5 seconds a visitor should feel who Meet is, see proof of skill, and know how to work with Netran. Signature concept "The Journey" (scroll as a river run, N-shard motif), dark-mode hero experience + polished light mode, Three.js shard hero, Lenis + GSAP motion, Playground showpiece, honest content (no invented clients/stats), all key pages.

## User decisions (from clarifications)
- Logo: user will upload real files later → faithful placeholder SVG (heavy rounded lowercase "netran" wordmark + angular N with two parallelogram accent blades) built to be swapped.
- Playground: BOTH mini-game (Shardfall mini, canvas) AND live AI copilot (Emergent LLM key, gpt-5.4, streaming SSE).
- Forms: store in MongoDB + email notification via Emergent-managed Resend (no key needed).
- Scope pass 1: full home + Products, Services, Work, About, Contact (+ Journal index, Legal stub, 404). Pass 2: journal articles, product detail templates, careers, full legal, process page.

## Architecture
- FastAPI backend (/app/backend/server.py): /api/health, /api/contact, /api/waitlist, /api/newsletter, /api/upload (5MB cap), /api/ai/idea (SSE stream via emergentintegrations LlmChat gpt-5.4), email notify with guardrail gate (_assert_safe_email), Mongo via MONGO_URL only.
- React CRA frontend: framer-motion, gsap+ScrollTrigger, lenis, three (vanilla), cmdk, sonner, tailwind tokens (ink #0B0F14, deep #0E1220, indigo #2501FD, peri #7870FF).
- Fonts: Bricolage Grotesque (display, variable), Onest (body), JetBrains Mono (labels/metadata).
- Signature systems: Preloader (shards assemble N + %), custom cursor with contextual labels, TrailLine (scroll progress + clickable waypoints), route wipes, ⌘K palette, Konami/logo easter egg (shard burst + toast), cookie notice.
- Home: Hero (3D N: cursor parallax, scroll explode, particle dust, SVG fallback) → honest metrics + tech marquee → The Fork (products|services) → horizontal-scroll product showcase (pinned on desktop) → services bento → case studies → draggable process timeline → Playground (game + AI) → founder note → tech marquee (velocity skew) → trust slots → journal preview → final CTA.

## Implemented (2025-11-25)
- All pages above; multi-step contact form (5 steps, validation, file upload, success animation); waitlist + newsletter with toasts; backend endpoints verified end-to-end (email_sent:true on test enquiry; AI stream verified).
- Content honesty: Sample/Sample project badges, [FILL] placeholders for founder details, only true metrics (Mumbai, 24h replies, free consult).

## Implemented (2025-11-29 — pass 2)
- Fixed 3D N orientation (was mirrored/inverted — polygons were built in screen coords where Y is down; flipped to Three.js world coords where Y is up; camera pulled back from z=30 to z=34). Material, extrusion, bevel, lighting preserved.
- Removed custom cursor entirely: deleted Cursor component, its mount in App.js, and the body[data-custom-cursor] CSS. Native browser cursors restored (arrow, I-beam on inputs, pointer on buttons/links).
- Founder details filled from real data: Meet Patel, SVKM's D.J. Sanghvi COE, B.Tech IT (likely final year — pending confirmation), interests, intro, "why Netran" brand philosophy, early projects (Hospital Mgmt System Python+Tkinter, Blood Donor, Courier, E-commerce, CareerVerse), favourite trip pending. No [FILL] placeholders remain on About.
- Product detail template at /products/:slug for rapids, shardfall, mintdesk: hero with product-specific realistic UI mockup (dashboard for Mintdesk, workspace for Rapids, gameplay screen for Shardfall), features list, platforms, built-with tech, interactive roadmap (Now/Next/Later), status-aware CTA (waitlist for coming-soon, mailto access for live/beta), prev/next product nav. No invented release dates or store links.
- Journal article template at /journal/:slug: reading progress bar, auto TOC with active-section tracking, smooth heading nav, author byline (Meet Patel), date + read time, social share (X/LinkedIn/copy link), related posts, prev/next article nav. All 3 essays live with original content.

## Audit (2025-11-29) — production readiness
- Build: PASSES with `yarn build` (craco). Do NOT use `npx react-scripts build` — it bypasses the craco `@` alias and fails on `@/index.css`. Build output ~7.7MB (365KB gz main bundle). No production blockers.
- Routes: all 10 routes render HTTP 200 with a single h1 each (home, products, 3 product details, services, work, about, contact, journal, 3 articles, legal, 404).
- Metadata/SEO: title, meta description, og:title present; 0 images missing alt; 0 broken images.
- Custom cursor: fully removed (component, App.js mount, index.css rules). Remaining `cursor-pointer`/`data-cursor` strings are native CSS cursor hints only.
- ⌘K palette: rebuilt as custom cmdk-free component (search filter, grouped Pages+Products, arrow-key nav, Enter/Escape/outside-click). cmdk is now dead code (only referenced by unused src/components/ui/command.jsx).
- Unused deps (tree-shaken, not blocking): cmdk, recharts, swr, zod, @hookform/resolvers, date-fns, dayjs, lodash, next-themes, @tanstack/react-query, react-hook-form, embla-carousel-react, input-otp, react-resizable-panels, react-day-picker, vaul.

## Implemented (2025-11-29 — pass 3: real logo, legal, dep cleanup)
- Real logo: 3 official assets made public (wordmark webp, N-icon png, app-icon png) and stored in SITE.assets in content.js. Dark UI = app-icon + "netran" text; light mode = full official wordmark. Favicon + apple-touch-icon → app-icon URL. 404 and WebGL/SVG fallbacks → app-icon.
- 3D hero N reshaped to official mark: left leg / diagonal slash / right leg, both legs end high, indigo blades drop into the gaps. Verified reads as N.
- Legal pages written in full (privacy 8 sections, terms 9 sections, plain language, "Netran, operated by Meet Patel, Mumbai, India").
- Dependency cleanup: removed 16 unused deps (cmdk, recharts, swr, zod, @hookform/resolvers, date-fns, dayjs, lodash, next-themes, @tanstack/react-query, react-hook-form, embla-carousel-react, input-otp, react-resizable-panels, react-day-picker, vaul); deleted 8 dead ui shims that imported them; removed react-query provider from index.js. Deps 59→43. Build passes (12s).

## Fixed (2025-11-29 — navbar mega-menu hover)
- Root cause: navbar link container and mega panel were separate hover areas; the link container's onMouseLeave closed the menu when the cursor crossed the physical gap to the panel.
- Fix: rewrote Navbar — each dropdown trigger now owns a shared hover wrapper containing the link, an invisible connector bridge (h-6, pt-3) and the panel; onMouseLeave on the shared wrapper with a 180ms close-delay timer (cleared on re-enter). Escape, outside nav, and route change all close it. Desktop verified (no gap, stays open in panel, Escape/moving-away close, links navigate). Mobile: hamburger opens, tapping a link navigates and closes (restored setMobile(false) on route change). Native cursor preserved, no unrelated styling touched.

## Added (2025-11-29 — Process & Careers pages)
- Process page (/process): animated scrubbable five-station timeline, three engagement models, transparent flat-pricing note, four promises (NDA & IP, Security, 24h response, flat pricing), CTA. Moved engagement models + promises off Services (now links to /process).
- Careers page (/careers): three open roles, two internships, perks grid, 4-step "how pitching works", and a working pitch form (reuses /api/contact with service_type "Collaboration — <role>") that emails Meet. Wired routes, trails, Services mega-menu link, footer links. Build passes; both pages verified desktop.

## Audit (2025-11-29 — responsive sweep)
- Swept all 12 routes at 390 / 768 / 1280 / 1440 in dark theme, plus light theme at 390 + 1440. Zero horizontal overflow on every page/breakpoint. Hero text scales, buttons full-width + touch-friendly on mobile, contact/process/careers recompose well, navbar mega-menu works on desktop, hamburger on mobile, About/legal/journal read cleanly at laptop.
- Single fix: softened mobile light-mode hero shard-N opacity 0.50→0.40 (canvas is dark-on-dark; fade preserves readability behind body text in light mode). No other responsive issues found; no components redesigned or removed. Build passes.

## Backlog
- P1: Swap placeholder logo with founder's real files (public/favicon.svg + components/fx.jsx ShardMark/Wordmark + ShardHero fallback SVGs).
- P1: Founder confirmation pending — academic year (final year?), favourite trip, whether Hospital Mgmt System was definitively the first app.
- P2: CMS for journal/work/products, auth-ready admin, OG image generation, analytics.
- P2: Full legal text (privacy/terms are stubs), careers page, process/engagement dedicated page.
