import { useCallback, useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X, Moon, Sun, ChevronDown, ArrowRight } from "lucide-react";
import { Wordmark, Magnetic, Badge } from "./fx";
import { NAV_LINKS, PRODUCTS, SERVICES } from "../data/content";
import { useTheme } from "../lib/hooks";

const DropdownMenu = ({ kind, id, onSelect }) => {
  if (kind === "products") {
    return (
      <div
        id={id}
        data-testid="dropdown-products"
        className="absolute left-0 top-full z-50 mt-2 w-[340px] max-w-[calc(100vw-2rem)] rounded-xl border border-border bg-card p-2 text-card-foreground shadow-xl"
      >
        <div className="space-y-1">
          {PRODUCTS.map((p) => (
            <Link
              key={p.slug}
              to={`/products/${p.slug}`}
              onClick={onSelect}
              data-testid={`dropdown-product-${p.slug}`}
              className="group flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-peri"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground group-hover:text-peri">
                  {p.name}
                </p>
                <p className="truncate text-xs text-muted-foreground">{p.kind}</p>
              </div>
              <div className="shrink-0">
                <Badge kind={p.status}>{p.status}</Badge>
              </div>
            </Link>
          ))}
        </div>
        <div className="mt-1.5 border-t border-border pt-1.5">
          <Link
            to="/products"
            onClick={onSelect}
            data-testid="dropdown-all-products"
            className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold text-peri transition-colors hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-peri"
          >
            <span>All products</span>
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      id={id}
      data-testid="dropdown-services"
      className="absolute left-0 top-full z-50 mt-2 w-[320px] max-w-[calc(100vw-2rem)] rounded-xl border border-border bg-card p-2 text-card-foreground shadow-xl"
    >
      <div className="space-y-0.5">
        {SERVICES.slice(0, 6).map((s) => (
          <Link
            key={s.slug}
            to={`/services#${s.slug}`}
            onClick={onSelect}
            data-testid={`dropdown-service-${s.slug}`}
            className="block truncate rounded-lg px-3 py-2 text-sm font-medium text-foreground/90 transition-colors hover:bg-muted/70 hover:text-peri focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-peri"
          >
            {s.title}
          </Link>
        ))}
      </div>
      <div className="mt-1.5 flex items-center justify-between border-t border-border px-2 pt-2 pb-1">
        <Link
          to="/services"
          onClick={onSelect}
          data-testid="dropdown-all-services"
          className="rounded-md px-1.5 py-1 text-xs font-semibold text-peri hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-peri"
        >
          All 14 services →
        </Link>
        <Link
          to="/process"
          onClick={onSelect}
          data-testid="dropdown-process-link"
          className="rounded-md px-1.5 py-1 text-xs font-semibold text-muted-foreground hover:text-peri focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-peri"
        >
          Process →
        </Link>
      </div>
    </div>
  );
};

const Navbar = ({ onCmdk }) => {
  const [scrolled, setScrolled] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null); // null | "products" | "services"
  const [mobile, setMobile] = useState(false);
  const [theme, toggleTheme] = useTheme();
  const location = useLocation();
  const navRef = useRef(null);

  const closeDropdown = useCallback(() => {
    setActiveDropdown(null);
  }, []);

  const toggleDropdown = (kind) => {
    setActiveDropdown((cur) => (cur === kind ? null : kind));
  };

  // Close dropdown and mobile menu on route navigation
  useEffect(() => {
    closeDropdown();
    setMobile(false);
  }, [location.pathname, closeDropdown]);

  // Close on Escape or click outside
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        closeDropdown();
        setMobile(false);
      }
    };
    const onPointerDown = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        closeDropdown();
      }
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [closeDropdown]);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 24);
    fn();
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  return (
    <header
      ref={navRef}
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled ? "glass border-b border-border py-2.5" : "py-4"
      }`}
      data-testid="navbar"
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 lg:px-8" aria-label="Main navigation">
        <Link to="/" aria-label="netran home" onClick={closeDropdown}>
          <Wordmark />
        </Link>

        {/* Desktop navigation — click-controlled dropdowns */}
        <div className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((l) =>
            l.mega ? (
              <div key={l.to} className="relative">
                <button
                  type="button"
                  data-testid={`nav-trigger-${l.label.toLowerCase()}`}
                  aria-expanded={activeDropdown === l.mega}
                  aria-controls={`dropdown-${l.mega}`}
                  onClick={() => toggleDropdown(l.mega)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-peri ${
                    activeDropdown === l.mega || location.pathname.startsWith(l.to)
                      ? "text-peri"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span>{l.label}</span>
                  <ChevronDown
                    size={14}
                    aria-hidden="true"
                    className={`transition-transform duration-200 ${
                      activeDropdown === l.mega ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {location.pathname.startsWith(l.to) && (
                  <span className="absolute inset-x-4 -bottom-0.5 h-px bg-peri" />
                )}
                {activeDropdown === l.mega && (
                  <DropdownMenu
                    kind={l.mega}
                    id={`dropdown-${l.mega}`}
                    onSelect={closeDropdown}
                  />
                )}
              </div>
            ) : (
              <div key={l.to} className="relative">
                <NavLink
                  to={l.to}
                  data-testid={`nav-link-${l.label.toLowerCase()}`}
                  onClick={closeDropdown}
                  className={({ isActive }) =>
                    `rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-peri ${
                      isActive ? "text-peri" : "text-muted-foreground hover:text-foreground"
                    }`
                  }
                >
                  {l.label}
                </NavLink>
                {location.pathname.startsWith(l.to) && (
                  <span className="absolute inset-x-4 -bottom-0.5 h-px bg-peri" />
                )}
              </div>
            )
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="nav-cmd-k-trigger"
            onClick={() => {
              closeDropdown();
              onCmdk();
            }}
            className="hidden items-center gap-1.5 rounded-full border border-border px-3 py-2 text-muted-foreground transition-colors hover:border-peri hover:text-peri md:flex"
            aria-label="Open command palette"
          >
            <span className="label-mono text-[10px]">⌘K</span>
          </button>
          <button
            type="button"
            data-testid="nav-theme-toggle"
            onClick={toggleTheme}
            aria-label="Toggle light and dark mode"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-peri hover:text-peri"
          >
            {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
          </button>
          <Magnetic className="hidden sm:inline-block">
            <Link
              to="/contact"
              data-testid="nav-cta-quote"
              onClick={closeDropdown}
              className="btn-primary px-5 py-2.5 text-sm"
            >
              Get a quote
            </Link>
          </Magnetic>
          <button
            type="button"
            data-testid="nav-mobile-toggle"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border lg:hidden"
            onClick={() => setMobile((v) => !v)}
            aria-label="Menu"
            aria-expanded={mobile}
          >
            {mobile ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </nav>

      {/* Mobile navigation drawer */}
      {mobile && (
        <div
          className="glass fixed inset-0 top-[56px] z-40 flex flex-col gap-1 overflow-y-auto px-6 pt-8 pb-8 lg:hidden"
          data-testid="mobile-menu"
        >
          {NAV_LINKS.map((l) => (
            <div key={l.to}>
              <NavLink
                to={l.to}
                onClick={() => setMobile(false)}
                className={({ isActive }) =>
                  `block border-b border-border py-4 font-display text-3xl font-bold tracking-tight ${
                    isActive ? "text-peri" : ""
                  }`
                }
                data-testid={`mobile-link-${l.label.toLowerCase()}`}
              >
                {l.label}
              </NavLink>
            </div>
          ))}
          <Link
            to="/contact"
            onClick={() => setMobile(false)}
            data-testid="mobile-cta-quote"
            className="btn-primary mt-6 py-4 text-center text-base"
          >
            Get a quote
          </Link>
          <p className="label-mono mt-6 text-center text-muted-foreground">Mumbai, India — netran.in</p>
        </div>
      )}
    </header>
  );
};

export default Navbar;
