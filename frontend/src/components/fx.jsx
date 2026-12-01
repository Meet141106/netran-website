import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { useTheme } from "../lib/hooks";
import { SITE } from "../data/content";

/* ---------------- Logo: official Netran assets. Dark UI gets the app icon; light mode gets the full wordmark. ---------------- */
export const ShardMark = ({ size = 34, className = "" }) => (
  <img
    src={SITE.assets.appIcon}
    alt=""
    width={size}
    height={size}
    style={{ width: size, height: size }}
    className={`block overflow-hidden rounded-[22%] ${className}`}
    aria-hidden="true"
  />
);

export const Wordmark = ({ size = 22, onClick, testid = "nav-logo-link" }) => {
  const [theme] = useTheme();
  return (
    <span
      data-testid={testid}
      onClick={onClick}
      className="inline-flex cursor-pointer items-center gap-2.5 select-none"
      role="img"
      aria-label="netran home"
    >
      {theme === "light" ? (
        <img src={SITE.assets.wordmark} alt="Netran Studio" width={104} height={size + 10} decoding="async" style={{ height: size + 10, width: "auto" }} className="block" />
      ) : (
        <>
          <motion.span whileHover={{ rotate: -8, scale: 1.06 }} data-magnetic className="block">
            <ShardMark size={size + 10} />
          </motion.span>
          <span className="font-display font-extrabold lowercase tracking-tightest" style={{ fontSize: size }}>
            netran
          </span>
        </>
      )}
    </span>
  );
};

/* ---------------- Status + sample badges ---------------- */
export const Badge = ({ kind = "Prototype", dashed = false, children, testid }) => (
  <span
    data-testid={testid}
    className={`label-mono inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 ${
      dashed ? "border-dashed border-amber-500/50 text-amber-700 dark:text-amber-300/90" : "border-border bg-muted/60 dark:bg-white/5 text-muted-foreground"
    }`}
  >
    {(kind === "Live" || kind === "Completed") && <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulseglow" />}
    {(kind === "Beta" || kind === "Prototype") && <span className="h-1.5 w-1.5 rounded-full bg-peri animate-pulseglow" />}
    {kind === "Development" && <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulseglow" />}
    {kind === "Playground" && <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulseglow" />}
    {children || kind}
  </span>
);

/* ---------------- Reveal wrapper ---------------- */
export const Reveal = ({ children, delay = 0, y = 28, className = "", once = true, ...rest }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once, amount: 0.15 }}
    transition={{ duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
    {...rest}
  >
    {children}
  </motion.div>
);

/* ---------------- Split line-mask reveal ---------------- */
export const SplitLines = ({ lines, className = "", lineClass = "", delay = 0, as: Tag = "span", stagger = 0.12, ...rest }) => (
  <Tag className={className} aria-label={lines.join(" ")} {...rest}>
    {lines.map((line, i) => (
      <motion.span
        key={i}
        className="block overflow-hidden pb-[0.08em] -mb-[0.08em]"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.4 }}
      >
        <motion.span
          aria-hidden="true"
          className={`block will-change-transform ${lineClass}`}
          variants={{ hidden: { y: "115%" }, show: { y: "0%" } }}
          transition={{ duration: 0.9, delay: delay + i * stagger, ease: [0.16, 1, 0.3, 1] }}
        >
          {line}
        </motion.span>
      </motion.span>
    ))}
  </Tag>
);

/* ---------------- Magnetic hover ---------------- */
export const Magnetic = ({ children, strength = 0.35, className = "" }) => {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 200, damping: 16 });
  const sy = useSpring(y, { stiffness: 200, damping: 16 });
  return (
    <motion.div
      ref={ref}
      data-magnetic
      className={`inline-block ${className}`}
      style={{ x: sx, y: sy }}
      onMouseMove={(e) => {
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * strength);
        y.set((e.clientY - r.top - r.height / 2) * strength);
      }}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
};

/* ---------------- Text scramble ---------------- */
const GLYPHS = "#/\\<>*+=~—";
export const ScrambleText = ({ text, className = "", testid }) => {
  const [out, setOut] = useState(text);
  const timer = useRef(null);
  const start = () => {
    let frame = 0;
    clearInterval(timer.current);
    timer.current = setInterval(() => {
      frame += 1;
      const reveal = Math.floor(frame / 2);
      setOut(
        text
          .split("")
          .map((c, i) => (i < reveal || c === " " ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0]))
          .join("")
      );
      if (reveal >= text.length) clearInterval(timer.current);
    }, 28);
  };
  useEffect(() => () => clearInterval(timer.current), []);
  return (
    <span className={className} onMouseEnter={start} data-testid={testid}>
      {out}
    </span>
  );
};

/* ---------------- Marquee (single content copy per loop, second half aria-hidden) ---------------- */
export const Marquee = ({ children, slow = false, className = "" }) => (
  <div className={`mask-fade-x overflow-hidden ${className}`}>
    <div className={`flex w-max gap-0 ${slow ? "animate-marquee-slow" : "animate-marquee"}`}>
      <div className="flex shrink-0 items-center">{children}</div>
      <div className="flex shrink-0 items-center" aria-hidden="true">{children}</div>
    </div>
  </div>
);

/* ---------------- Spotlight-follow card ---------------- */
export const SpotlightCard = ({ children, className = "", testid }) => {
  const ref = useRef(null);
  return (
    <div
      ref={ref}
      data-testid={testid}
      onMouseMove={(e) => {
        const r = ref.current.getBoundingClientRect();
        ref.current.style.setProperty("--mx", `${e.clientX - r.left}px`);
        ref.current.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
      className={`group relative overflow-hidden rounded-2xl border border-border bg-card transition-colors duration-300 hover:border-peri/50 ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(340px circle at var(--mx, 50%) var(--my, 50%), rgba(120,112,255,0.13), transparent 65%)",
        }}
      />
      {children}
    </div>
  );
};

/* ---------------- 3D tilt card ---------------- */
export const TiltCard = ({ children, className = "", max = 8, testid }) => {
  const ref = useRef(null);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 180, damping: 18 });
  const sry = useSpring(ry, { stiffness: 180, damping: 18 });
  return (
    <motion.div
      ref={ref}
      data-testid={testid}
      data-magnetic
      className={className}
      style={{ rotateX: srx, rotateY: sry, transformPerspective: 900 }}
      onMouseMove={(e) => {
        const r = ref.current.getBoundingClientRect();
        ry.set(((e.clientX - r.left) / r.width - 0.5) * max * 2);
        rx.set(-(((e.clientY - r.top) / r.height) - 0.5) * max * 2);
      }}
      onMouseLeave={() => {
        rx.set(0);
        ry.set(0);
      }}
    >
      {children}
    </motion.div>
  );
};

/* ---------------- Preloader: shards assemble the N ---------------- */
const SHARD_POLYS = [
  { points: "10,9 17,9 17,39 10,39", from: { x: -140, y: -90, r: -40 } },
  { points: "17,9 23.5,9 40,39 33.5,39", from: { x: 60, y: 130, r: 70 } },
  { points: "34,9 40,9 40,39 34,39", from: { x: 120, y: -110, r: 50 } },
  { points: "39,5 45,11 45,14 39,8", from: { x: 160, y: -60, r: 90 } },
  { points: "9,34 15,40 15,43 9,37", from: { x: -160, y: 80, r: -90 } },
];

export const Preloader = ({ done }) => {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const t0 = performance.now();
    const dur = 1500;
    let raf;
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      setPct(Math.round(100 * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
      else setTimeout(done, 260);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [done]);

  return (
    <motion.div
      data-testid="preloader"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ink"
      exit={{ clipPath: "polygon(0 0, 100% 0, 96% 0, 92% 100%, 4% 100%, 0 100%)", y: "-8%", opacity: 0.9 }}
      transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
    >
      <svg width="120" height="120" viewBox="0 0 48 48" aria-hidden="true">
        {SHARD_POLYS.map((s, i) => (
          <motion.polygon
            key={i}
            points={s.points}
            fill="white"
            initial={{ x: s.from.x, y: s.from.y, rotate: s.from.r, opacity: 0 }}
            animate={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.1 + i * 0.12, ease: [0.16, 1, 0.3, 1] }}
          />
        ))}
      </svg>
      <div className="mt-8 font-display text-2xl font-extrabold lowercase tracking-tightest text-white">netran</div>
      <div className="label-mono mt-3 text-peri" data-testid="preloader-counter">{pct}%</div>
      <div className="mt-4 h-px w-40 overflow-hidden bg-white/10">
        <motion.div className="h-full bg-peri" style={{ width: `${pct}%` }} />
      </div>
    </motion.div>
  );
};

/* ---------------- Trail line (right edge) + mobile top bar ---------------- */
export const TrailLine = ({ sections = [] }) => {
  const { scrollYProgress } = useScroll();
  const scaleY = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  const [active, setActive] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const mid = window.innerHeight * 0.45;
      let idx = 0;
      sections.forEach((s, i) => {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= mid) idx = i;
      });
      setActive(idx);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [sections]);

  const jump = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (window.__lenis) window.__lenis.scrollTo(el, { offset: -70 });
    else el.scrollIntoView({ behavior: "smooth" });
  };

  if (!sections.length) return null;
  return (
    <>
      <div className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-2.5 lg:flex" data-testid="trail-line">
        <div className="label-mono rotate-90 whitespace-nowrap text-[9px] text-muted-foreground/70">the journey</div>
        <div className="relative my-2 h-64 w-px bg-border">
          <motion.div className="absolute left-0 top-0 w-full origin-top bg-peri" style={{ scaleY, height: "100%" }} />
          {sections.map((s, i) => (
            <button
              key={s.id}
              data-testid={`trail-waypoint-${s.id}`}
              aria-label={`Jump to ${s.label}`}
              onClick={() => jump(s.id)}
              className="group absolute left-1/2 -translate-x-1/2 -translate-y-1/2 p-1.5"
              style={{ top: `${(i / Math.max(sections.length - 1, 1)) * 100}%` }}
            >
              <span
                className={`block rounded-full transition-all duration-300 ${
                  i === active ? "h-2.5 w-2.5 bg-peri shadow-[0_0_12px_rgba(120,112,255,0.9)]" : "h-1.5 w-1.5 bg-muted-foreground/50 group-hover:bg-peri"
                }`}
              />
              <span className="label-mono pointer-events-none absolute right-6 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-md border border-border bg-surface px-2 py-1 text-[9px] opacity-0 transition-opacity group-hover:opacity-100">
                {s.label}
              </span>
            </button>
          ))}
        </div>
        <div className="label-mono rotate-90 whitespace-nowrap text-[9px] text-muted-foreground/70">summit</div>
      </div>
      <motion.div className="fixed left-0 top-0 z-40 h-[2px] w-full origin-left bg-peri lg:hidden" style={{ scaleX: scaleY }} data-testid="trail-line-mobile" />
    </>
  );
};

/* ---------------- Page wipe (shard-shaped route transition) ---------------- */
export const PageWipe = () => (
  <motion.div
    className="pointer-events-none fixed inset-0 z-[70] bg-deep"
    initial={{ clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)" }}
    animate={{ clipPath: "polygon(112% 0, 128% 0, 128% 100%, 112% 100%)" }}
    transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1], delay: 0.08 }}
  >
    <div className="absolute right-[6%] top-1/2 h-24 w-10 -translate-y-1/2 rotate-12 bg-peri/20" />
  </motion.div>
);

/* ---------------- Shard burst (easter egg) ---------------- */
export const ShardBurst = () => {
  const [burstId, setBurstId] = useState(0);
  useEffect(() => {
    const fn = () => setBurstId((n) => n + 1);
    window.addEventListener("netran:easteregg", fn);
    return () => window.removeEventListener("netran:easteregg", fn);
  }, []);
  return (
    <AnimatePresence>
      {burstId > 0 && (
        <motion.div key={burstId} className="pointer-events-none fixed inset-0 z-[95]" exit={{ opacity: 0 }} onAnimationComplete={() => setTimeout(() => setBurstId(0), 1200)}>
          {Array.from({ length: 26 }).map((_, i) => {
            const angle = (i / 26) * Math.PI * 2;
            const dist = 240 + Math.random() * 340;
            return (
              <motion.span
                key={i}
                className="absolute left-1/2 top-1/2 h-5 w-2.5"
                style={{ background: i % 3 ? "var(--peri-soft)" : "#fff", borderRadius: 2 }}
                initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
                animate={{ x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, rotate: 320 + Math.random() * 300, opacity: 0 }}
                transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
              />
            );
          })}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

/* ---------------- Section heading ---------------- */
export const SectionHead = ({ eyebrow, title, lines, desc, as = "h2", className = "" }) => (
  <div className={className}>
    {eyebrow && <Reveal><p className="eyebrow">{eyebrow}</p></Reveal>}
    <SplitLines
      lines={lines || [title]}
      as={as}
      className="mt-4 max-w-3xl font-display text-3xl font-extrabold leading-[1.04] tracking-tightest sm:text-4xl lg:text-[2.75rem]"
      delay={0.08}
    />
    {desc && (
      <Reveal delay={0.2}>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">{desc}</p>
      </Reveal>
    )}
  </div>
);

/* ---------------- Cookie notice ---------------- */
export const CookieNotice = () => {
  const [show, setShow] = useState(() => !localStorage.getItem("netran-cookies"));
  if (!show) return null;
  return (
    <motion.div
      initial={{ y: 80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 2.2, ease: [0.16, 1, 0.3, 1] }}
      className="glass glow-ring fixed bottom-4 left-4 right-4 z-[80] mx-auto max-w-md rounded-2xl border border-border p-4 sm:right-auto"
      data-testid="cookie-notice"
    >
      <p className="text-sm text-muted-foreground">
        A few cookies, only to understand traffic. Nothing sold, nothing tracked across the web.
      </p>
      <div className="mt-3 flex gap-2">
        <button data-testid="cookie-accept-btn" onClick={() => { localStorage.setItem("netran-cookies", "accepted"); setShow(false); }} className="btn-primary px-4 py-1.5 text-xs">Accept</button>
        <button data-testid="cookie-decline-btn" onClick={() => { localStorage.setItem("netran-cookies", "declined"); setShow(false); }} className="btn-ghost px-4 py-1.5 text-xs">No thanks</button>
      </div>
    </motion.div>
  );
};
