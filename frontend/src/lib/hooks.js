import { createContext, useContext, useEffect, useMemo, useRef, useState, useCallback } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export const usePrefersReducedMotion = () => {
  const [reduced, setReduced] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fn = (e) => setReduced(e.matches);
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);
  return reduced;
};

export const useIsTouch = () =>
  useMemo(() => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches, []);

/* Theme: light is default for first-time visitors; saved preference is respected. */
export const useThemeState = () => {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem("netran-theme");
      if (saved === "dark" || saved === "light") return saved;
    } catch {}
    return "light";
  });
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("light", theme === "light");
    root.classList.toggle("dark", theme === "dark");
    try {
      localStorage.setItem("netran-theme", theme);
    } catch {}
  }, [theme]);
  return [theme, useCallback(() => setTheme((t) => (t === "light" ? "dark" : "light")), [])];
};

export const ThemeCtx = createContext(["light", () => {}]);
export const useTheme = () => useContext(ThemeCtx);

/* Lenis + GSAP handshake. One instance for the whole app. */
export const useLenis = (enabled = true) => {
  const lenisRef = useRef(null);
  useEffect(() => {
    if (!enabled) return undefined;
    const lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    lenisRef.current = lenis;
    window.__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [enabled]);
  return lenisRef;
};

/* number counter that runs once when visible */
export const useCountUp = (target, inView, duration = 1400) => {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!inView) return undefined;
    let raf;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 4);
      setVal(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, target, duration]);
  return val;
};
