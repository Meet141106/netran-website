import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Moon, Sun, ArrowUpRight } from "lucide-react";
import { Wordmark, ScrambleText, Magnetic, Badge } from "./fx";
import { NAV_LINKS, PRODUCTS, SERVICES } from "../data/content";
import { useTheme } from "../lib/hooks";

const CLOSE_DELAY = 180; // ms grace before the menu dismisses

const MegaPanel = ({ kind, onNavigate }) => {
  if (kind === "products")
    return (
      <div className="grid grid-cols-3 gap-3 p-3">
        {PRODUCTS.map((p) => (
          <Link key={p.slug} to={`/products/${p.slug}`} onClick={onNavigate} data-testid={`mega-product-${p.slug}`} className="group rounded-xl border border-transparent p-4 transition-colors hover:border-peri/40 hover:bg-white/5">
            <div className="flex items-center justify-between">
              <span className="font-display text-lg font-bold lowercase">{p.name}</span>
              <ArrowUpRight size={14} className="text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{p.kind}</p>
            <div className="mt-3"><Badge kind={p.status}>{p.status}</Badge></div>
          </Link>
        ))}
      </div>
    );
  return (
    <div className="grid grid-cols-3 gap-x-6 gap-y-1 p-4">
      {SERVICES.slice(0, 6).map((s) => (
        <Link key={s.slug} to={`/services#${s.slug}`} onClick={onNavigate} data-testid={`mega-service-${s.slug}`} className="rounded-lg px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground">
          {s.title}
        </Link>
      ))}
      <div className="col-span-3 mt-2 flex items-center justify-between border-t border-border px-3 pt-3">
        <span className="label-mono text-muted-foreground">14 services, end to end</span>
        <div className="flex gap-4">
          <Link to="/services" onClick={onNavigate} className="text-sm font-semibold text-peri">All services →</Link>
          <Link to="/process" onClick={onNavigate} data-testid="mega-process-link" className="text-sm font-semibold text-peri">Process & pricing →</Link>
        </div>
      </div>
    </div>
  );
};

const Navbar = ({ onCmdk }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mega, setMega] = useState(null);
  const [mobile, setMobile] = useState(false);
  const [theme, toggleTheme] = useTheme();
  const location = useLocation();
  const closeTimer = useRef(null);

  const openMenu = (kind) => {
    clearTimeout(closeTimer.current);
    closeTimer.current = null;
    if (kind) setMega(kind);
  };
  const scheduleClose = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setMega(null), CLOSE_DELAY);
  };
  const closeNow = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = null;
    setMega(null);
  };

  // close on navigation + Escape
  useEffect(() => {
    closeNow();
    setMobile(false);
  }, [location.pathname]);
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && closeNow();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 24);
    fn();
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);
  useEffect(() => () => clearTimeout(closeTimer.current), []);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled ? "glass border-b border-border py-2.5" : "py-4"}`} data-testid="navbar">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 lg:px-8">
        <Link to="/" aria-label="netran home" onClick={closeNow}>
          <Wordmark />
        </Link>

        {/* desktop links — each dropdown trigger owns a shared hover area with its panel */}
        <div className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((l) =>
            l.mega ? (
              <div
                key={l.to}
                className="relative"
                onMouseEnter={() => openMenu(l.mega)}
                onMouseLeave={scheduleClose}
                onFocus={() => openMenu(l.mega)}
              >
                <NavLink
                  to={l.to}
                  data-testid={`nav-link-${l.label.toLowerCase()}`}
                  aria-haspopup="true"
                  aria-expanded={mega === l.mega}
                  className={({ isActive }) =>
                    `rounded-full px-4 py-2 text-sm font-medium transition-colors ${isActive ? "text-peri" : "text-muted-foreground hover:text-foreground"}`
                  }
                >
                  <ScrambleText text={l.label} />
                </NavLink>
                {l.to === location.pathname && <span className="absolute inset-x-4 -bottom-0.5 h-px bg-peri" />}

                <AnimatePresence>
                  {mega === l.mega && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute left-1/2 top-full z-50 -translate-x-1/2 pt-3"
                      data-testid={`mega-menu-${l.mega}`}
                    >
                      {/* invisible connector: bridges the physical gap so the cursor never leaves the hover area */}
                      <span className="absolute -top-3 left-0 right-0 h-6" aria-hidden="true" />
                      <div className="glass glow-ring overflow-hidden rounded-2xl border border-border shadow-2xl" style={{ minWidth: 460 }}>
                        <MegaPanel kind={l.mega} onNavigate={closeNow} />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div key={l.to} className="relative">
                <NavLink
                  to={l.to}
                  data-testid={`nav-link-${l.label.toLowerCase()}`}
                  className={({ isActive }) =>
                    `rounded-full px-4 py-2 text-sm font-medium transition-colors ${isActive ? "text-peri" : "text-muted-foreground hover:text-foreground"}`
                  }
                >
                  <ScrambleText text={l.label} />
                </NavLink>
                {l.to === location.pathname && <span className="absolute inset-x-4 -bottom-0.5 h-px bg-peri" />}
              </div>
            )
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            data-testid="nav-cmd-k-trigger"
            onClick={onCmdk}
            className="hidden items-center gap-1.5 rounded-full border border-border px-3 py-2 text-muted-foreground transition-colors hover:border-peri hover:text-peri md:flex"
            aria-label="Open command palette"
          >
            <span className="label-mono text-[10px]">⌘K</span>
          </button>
          <button
            data-testid="nav-theme-toggle"
            onClick={toggleTheme}
            aria-label="Toggle light and dark mode"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-peri hover:text-peri"
          >
            {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
          </button>
          <Magnetic className="hidden sm:inline-block">
            <Link to="/contact" data-testid="nav-cta-quote" className="btn-primary px-5 py-2.5 text-sm">Get a quote</Link>
          </Magnetic>
          <button data-testid="nav-mobile-toggle" className="flex h-9 w-9 items-center justify-center rounded-full border border-border lg:hidden" onClick={() => setMobile((v) => !v)} aria-label="Menu" aria-expanded={mobile}>
            {mobile ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </nav>

      {/* mobile menu */}
      <AnimatePresence>
        {mobile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="glass fixed inset-0 top-[56px] z-40 flex flex-col gap-1 px-6 pt-8 lg:hidden"
            data-testid="mobile-menu"
          >
            {NAV_LINKS.map((l, i) => (
              <motion.div key={l.to} initial={{ x: -24, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.05 + i * 0.06, ease: [0.16, 1, 0.3, 1] }}>
                <NavLink to={l.to} className={({ isActive }) => `block border-b border-border py-4 font-display text-3xl font-bold tracking-tight ${isActive ? "text-peri" : ""}`} data-testid={`mobile-link-${l.label.toLowerCase()}`}>
                  {l.label}
                </NavLink>
              </motion.div>
            ))}
            <Link to="/contact" data-testid="mobile-cta-quote" className="btn-primary mt-6 py-4 text-center text-base">Get a quote</Link>
            <p className="label-mono mt-6 text-center text-muted-foreground">Mumbai, India — @netranai</p>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
