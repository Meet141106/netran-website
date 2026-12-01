# NETRAN — Final Browser Visual & Interaction QA Report

**Date:** December 1, 2026  
**Workspace:** `/Users/meet/Meet_Projects/netran-shards-export`  
**Target URL:** `http://localhost:3000` (React dev server `task-177` running; FastAPI backend `task-877` running on `:8000`)  
**Browser Automation Status:** **UNAVAILABLE** (`Could not find DevToolsActivePort at /Users/meet/Library/Application Support/Google/Chrome/DevToolsActivePort`)

---

## Executive Summary

**Live Chrome browser automation was unavailable during this QA pass** because Chrome remote debugging (`DevToolsActivePort`) is not active on this machine. Per QA rules, **no visual, DOM, screenshot, or runtime console checks are claimed as passed** — all live browser items are explicitly marked **UNVERIFIED**.

Static/HTTP checks on direct SPA route serving (`http://localhost:3000`) and asset serving were executed and are reported below.

---

## 1. Viewport Verification Matrix (Live Chrome)

| Viewport | Status | Screenshots | Console Errors | Horizontal Overflow |
| :--- | :---: | :---: | :---: | :---: |
| `1440 × 900` (Desktop) | **UNVERIFIED** | None (Chrome DevTools unavailable) | **UNVERIFIED** | **UNVERIFIED** |
| `1280 × 800` (Laptop) | **UNVERIFIED** | None (Chrome DevTools unavailable) | **UNVERIFIED** | **UNVERIFIED** |
| `1024 × 768` (Small Desktop) | **UNVERIFIED** | None (Chrome DevTools unavailable) | **UNVERIFIED** | **UNVERIFIED** |
| `768 × 1024` (Tablet) | **UNVERIFIED** | None (Chrome DevTools unavailable) | **UNVERIFIED** | **UNVERIFIED** |
| `375 × 812` (Mobile) | **UNVERIFIED** | None (Chrome DevTools unavailable) | **UNVERIFIED** | **UNVERIFIED** |

---

## 2. Feature & Interaction Checklist

| # | Verification Item | Live Browser Status | Non-Browser / Static Evidence |
| :---: | :--- | :---: | :--- |
| 1 | Products and Services click dropdowns | **UNVERIFIED** | Implemented in `Navbar.jsx` with `activeDropdown` state and semantic `<button>` triggers (`aria-expanded`, `aria-controls`). |
| 2 | Dropdown positioning & outside-click dismissal | **UNVERIFIED** | `document` `mousedown` listener in `Navbar.jsx`; single-column `w-[340px]` / `w-[320px]` with `max-w-[calc(100vw-2rem)]`. |
| 3 | Keyboard navigation & Escape | **UNVERIFIED** | `keydown` `Escape` handler and native `<button>` `Enter`/`Space` handling in `Navbar.jsx`. |
| 4 | Light theme on every public route | **UNVERIFIED** | Default `"light"` in `index.html` and `hooks.js`; `.light` palette in `index.css`; `dark:` badge variants in `content.js` & `fx.jsx`. |
| 5 | Dark theme & saved preference persistence | **UNVERIFIED** | Inline `<head>` script in `index.html` + `localStorage` persistence in `hooks.js`. |
| 6 | Blog navigation, article links & legacy `/journal` redirects | **UNVERIFIED** (SPA redirect runtime) | Direct HTTP requests to `/blog`, `/blog/names-after-water`, `/journal`, and `/journal/names-after-water` all return `HTTP 200` (SPA index); `<Navigate>` redirects configured in `App.js`. |
| 7 | Product images, Work cards & Footer | **UNVERIFIED** (visual render) | All 4 preview assets (`careerverse-preview.jpg`, `communica-preview.jpg`, `operations-crm-preview.svg`, `shardfall-preview.svg`) return `HTTP 200` on `:3000/assets/*`. |
| 8 | Contact, newsletter & other forms | **UNVERIFIED** (live browser UI) | Backend `/api/contact`, `/api/waitlist`, `/api/newsletter`, `/api/upload` verified via automated tests (`20/20` backend tests passing). |
| 9 | Horizontal overflow, broken assets & console errors | **UNVERIFIED** | Requires live Chrome DevTools inspection. |

---

## 3. Direct Route HTTP Check (`http://localhost:3000`)

Executed via `curl -s -o /dev/null -w "%{http_code}"`:

- `/` → `200`
- `/products` → `200`
- `/services` → `200`
- `/work` → `200`
- `/about` → `200`
- `/blog` → `200`
- `/blog/names-after-water` → `200`
- `/journal` → `200`
- `/journal/names-after-water` → `200`
- `/contact` → `200`
- `/careers` → `200`
- `/process` → `200`

*(Note: HTTP `200` on a React SPA dev server confirms the server serves `index.html`; it does not prove client-side rendering, redirect execution, or absence of console errors.)*

---

## 4. How to Unblock Live Chrome QA

To run the full live Chrome visual, screenshot, and console QA across all 5 viewports:
1. Open Google Chrome and navigate to `chrome://inspect/#remote-debugging` and enable remote debugging (or launch Chrome with `--remote-debugging-port` so `/Users/meet/Library/Application Support/Google/Chrome/DevToolsActivePort` is created).
2. Re-run the browser QA pass against `http://localhost:3000`.
