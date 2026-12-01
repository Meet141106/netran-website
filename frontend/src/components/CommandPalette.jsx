import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { CornerDownLeft, Home, Layers, Wrench, Briefcase, User, Newspaper, Mail, Gamepad2, Bot, Droplets } from "lucide-react";

const ITEMS = [
  { id: "home", label: "Home", hint: "Back to the hero", icon: Home, to: "/", group: "Pages" },
  { id: "products", label: "Products", hint: "All Netran products", icon: Layers, to: "/products", group: "Pages" },
  { id: "services", label: "Services", hint: "Work with us", icon: Wrench, to: "/services", group: "Pages" },
  { id: "work", label: "Work", hint: "Case studies", icon: Briefcase, to: "/work", group: "Pages" },
  { id: "about", label: "About", hint: "Meet the founder", icon: User, to: "/about", group: "Pages" },
  { id: "blog", label: "Blog", hint: "Essays & field notes", icon: Newspaper, to: "/blog", group: "Pages" },
  { id: "contact", label: "Contact", hint: "Get a quote", icon: Mail, to: "/contact", group: "Pages" },
  { id: "careerverse", label: "CareerVerse", hint: "AI recruitment & placement engine", icon: Bot, to: "/products/careerverse", group: "Products" },
  { id: "communica", label: "Communica", hint: "NGO community & aid platform", icon: Droplets, to: "/products/communica", group: "Products" },
  { id: "operations-crm", label: "Travel & Visa Operations CRM", hint: "Business workflow & operations platform", icon: Layers, to: "/products/operations-crm", group: "Products" },
  { id: "shardfall", label: "Shardfall", hint: "In-browser canvas game", icon: Gamepad2, to: "/products/shardfall", group: "Products" },
];

const CommandPalette = ({ open, setOpen }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const results = query.trim()
    ? ITEMS.filter((i) => (i.label + " " + i.hint).toLowerCase().includes(query.trim().toLowerCase()))
    : ITEMS;

  // global open/close: Cmd/Ctrl+K and Escape
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setOpen]);

  // reset + focus when opened
  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
      const t = setTimeout(() => inputRef.current?.focus(), 30);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [open]);

  // keep active item in view
  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-idx="${active}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const go = (item) => {
    setOpen(false);
    navigate(item.to);
  };

  const onKeyDown = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (results[active]) go(results[active]);
    }
  };

  const grouped = results.reduce((acc, item) => {
    (acc[item.group] = acc[item.group] || []).push(item);
    return acc;
  }, {});
  let flatIdx = -1;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[85] flex items-start justify-center bg-ink/70 px-4 pt-[14vh] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={() => setOpen(false)}
          data-testid="command-palette-overlay"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            data-testid="command-palette"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="glow-ring w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={onKeyDown}
          >
            <div className="flex items-center gap-3 border-b border-border px-5">
              <span className="h-2 w-2 rotate-45 bg-peri" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => { setQuery(e.target.value); setActive(0); }}
                placeholder="Jump to a page or product…"
                aria-label="Search navigation"
                data-testid="command-palette-input"
                className="w-full bg-transparent py-4 text-sm outline-none placeholder:text-muted-foreground/60"
              />
              <kbd className="label-mono hidden rounded-md border border-border px-2 py-1 text-[9px] text-muted-foreground sm:block">esc</kbd>
            </div>

            <div ref={listRef} className="max-h-80 overflow-y-auto p-2" data-testid="command-palette-list">
              {results.length === 0 ? (
                <p className="px-4 py-10 text-center text-sm text-muted-foreground" data-testid="command-palette-empty">
                  Nothing called "{query}". Try "products" or "careerverse".
                </p>
              ) : (
                Object.entries(grouped).map(([group, items]) => (
                  <div key={group}>
                    <p className="label-mono px-3 pb-1 pt-3 text-[10px] text-muted-foreground">{group}</p>
                    {items.map((item) => {
                      flatIdx += 1;
                      const idx = flatIdx;
                      const Icon = item.icon;
                      const isActive = idx === active;
                      return (
                        <button
                          key={item.id}
                          data-idx={idx}
                          data-testid={`cmd-item-${item.id}`}
                          onMouseEnter={() => setActive(idx)}
                          onClick={() => go(item)}
                          className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left transition-colors ${isActive ? "bg-peri/15 text-peri" : "text-foreground"}`}
                        >
                          <span className="flex items-center gap-3">
                            <span className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${isActive ? "bg-peri/20" : "bg-muted/60 dark:bg-white/5"}`}>
                              <Icon size={15} />
                            </span>
                            <span>
                              <span className="block text-sm font-semibold">{item.label}</span>
                              <span className="block text-xs text-muted-foreground">{item.hint}</span>
                            </span>
                          </span>
                          {isActive && (
                            <span className="label-mono flex items-center gap-1 text-[9px] text-peri">
                              enter <CornerDownLeft size={11} />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-between border-t border-border px-5 py-2.5">
              <span className="label-mono text-[9px] text-muted-foreground">netran.in — from idea to shipped, fast</span>
              <span className="label-mono hidden gap-3 text-[9px] text-muted-foreground sm:flex">
                <span>↑↓ move</span><span>↵ open</span>
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CommandPalette;
