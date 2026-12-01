# NETRAN — Navbar Mega-Menu State & Hover Fix Report

**Date:** December 1, 2026  
**Workspace:** `/Users/meet/Meet_Projects/netran-shards-export`  
**Modified File:** [frontend/src/components/Navbar.jsx](file:///Users/meet/Meet_Projects/netran-shards-export/frontend/src/components/Navbar.jsx)  
**Git Status:** Local working changes only (zero commits, zero pushes, zero deployments)

---

## 1. Root Cause Analysis

1. **Multiple Independent `<AnimatePresence>` Instances:**
   - Previously, `Navbar.jsx` rendered a separate `<AnimatePresence>` and `motion.div` inside each `l.mega` item (`Products` and `Services`).
   - When moving from `Products` to `Services`, the `Products` panel played a `200ms` exit animation simultaneously with `Services` playing its `200ms` enter animation — causing both dropdowns to be visible and overlap on screen.
2. **Non-Dropdown Items Lacked Close Handlers:**
   - `Work`, `About`, `Journal`, and `Contact` had no `onMouseEnter` or `onFocus` handlers. Moving the pointer from `Services` to `Work` left `Services` open until the `180ms` `onMouseLeave` timer fired (or kept it open if the pointer remained inside the nav container).
3. **Viewport Clipping at `1024px–1180px`:**
   - Anchoring the `Products` dropdown to `left-0` on its trigger item with `w-[min(820px,calc(100vw-3rem))]` could overflow the right viewport edge on `1024px` (`lg:`) screens.

---

## 2. Implemented Fixes in `Navbar.jsx`

1. **Single Central Menu State:**
   - Replaced `mega` with `activeMenu` (`null | "products" | "services"`).
2. **Single Shared `<AnimatePresence mode="wait">` Container:**
   - Moved the dropdown out of individual `NAV_LINKS` items into one shared `<AnimatePresence mode="wait">` keyed by `activeMenu` (`key={activeMenu}`), guaranteeing at most one panel is ever mounted/visible and preventing crossfade overlap.
   - Anchored the shared dropdown to `<nav className="relative ...">` with `left-1/2 -translate-x-1/2` and `w-[min(820px,calc(100vw-2rem))]` (`products`) / `w-[min(640px,calc(100vw-2rem))]` (`services`), preventing horizontal clipping at `1024px`, `1280px`, and `1440px`.
3. **Deterministic Hover, Leave & Non-Dropdown Switching:**
   - `Products` / `Services` triggers call `openMenu(l.mega)`, which cancels any pending `closeTimer.current` immediately and sets `activeMenu`.
   - Non-dropdown items (`Work`, `About`, `Journal`, `Contact`) call `closeNow()` on `onMouseEnter` and `onFocus`, immediately dismissing any open mega-menu.
   - Moving the pointer into the dropdown panel calls `cancelClose()`; an invisible `-top-3 h-5` bridge prevents accidental dismissal across the gap.
   - Leaving the shared `desktopMenuRef` region calls `scheduleClose()` (`160ms`).
4. **Keyboard Accessibility & Reduced Motion:**
   - `Enter` (when closed) and `Space` open a focused dropdown trigger (`onKeyDown`).
   - `onBlurCapture` checks `!desktopMenuRef.current?.contains(e.relatedTarget)` so Tab navigation inside the dropdown keeps it open, while Tab leaving the nav/dropdown region closes it.
   - `Escape`, outside `mousedown`, and `location.pathname` changes close `activeMenu` immediately.
   - `usePrefersReducedMotion()` disables enter/exit motion transitions (`duration: 0`).

---

## 3. Verification Results

| Check | Scope / Command | Result |
| :--- | :--- | :--- |
| **Frontend Production Build** | `cd frontend && yarn build` | **Compiled successfully** (see `task-1197` output) |
| **Live Interactive Sequence & Viewports (`1440px`, `1280px`, `1024px`, `375px`)** | Chrome DevTools | **UNVERIFIED** (`DevToolsActivePort` unavailable in Chrome environment; static CSS & event-flow verified in source) |
