import React, { Suspense, lazy, useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, useLocation, Navigate, useParams } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { Toaster } from "sonner";
import { ThemeCtx, useLenis, useThemeState, useTheme, usePrefersReducedMotion } from "./lib/hooks";
import { AdminAuthCtx } from "./lib/adminApi";
import { initAnalytics } from "./utils/analytics";
import { Preloader, TrailLine, CookieNotice, ShardBurst } from "./components/fx";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import CommandPalette from "./components/CommandPalette";
import Home from "./pages/Home";
import { getTrail } from "./data/content";

const Products = lazy(() => import("./pages/Products"));
const Services = lazy(() => import("./pages/Services"));
const ServiceDetail = lazy(() => import("./pages/ServiceDetail"));
const Work = lazy(() => import("./pages/Work"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const Journal = lazy(() => import("./pages/Journal"));
const ArticlePage = lazy(() => import("./pages/ArticlePage"));
const ProductDetail = lazy(() => import("./pages/ProductDetail"));
const Process = lazy(() => import("./pages/Process"));
const Careers = lazy(() => import("./pages/Careers"));
const Legal = lazy(() => import("./pages/Legal"));
const Mumbai = lazy(() => import("./pages/Mumbai"));
const NotFound = lazy(() => import("./pages/NotFound"));
const AdminLogin = lazy(() => import("./pages/AdminLogin"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { err: false };
  }
  static getDerivedStateFromError() {
    return { err: true };
  }
  render() {
    if (this.state.err)
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-center text-foreground">
          <p className="font-display text-2xl font-extrabold">Something hit a rock.</p>
          <button onClick={() => { this.setState({ err: false }); window.location.href = "/"; }} className="btn-primary px-6 py-3 text-sm">
            Paddle back home
          </button>
        </div>
      );
    return this.props.children;
  }
}

const BlogSlugRedirect = () => {
  const { slug } = useParams();
  return <Navigate to={`/blog/${slug}`} replace />;
};

const Shell = () => {
  const [theme] = useTheme();
  const location = useLocation();
  const [loading, setLoading] = useState(() => !sessionStorage.getItem("netran-seen"));
  const [cmdk, setCmdk] = useState(false);
  const trail = getTrail(location.pathname);

  useEffect(() => {
    if (loading) return undefined;
    sessionStorage.setItem("netran-seen", "1");
    window.scrollTo(0, 0);
  }, [loading]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
    let idx = 0;
    const fn = (e) => {
      idx = e.key === KONAMI[idx] ? idx + 1 : e.key === KONAMI[0] ? 1 : 0;
      if (idx === KONAMI.length) {
        idx = 0;
        window.dispatchEvent(new CustomEvent("netran:easteregg"));
      }
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, []);

  return (
    <>
      <AnimatePresence>{loading && <Preloader done={() => setLoading(false)} />}</AnimatePresence>
      <ShardBurst />
      <Navbar onCmdk={() => setCmdk(true)} />
      <TrailLine sections={trail} />
      <CommandPalette open={cmdk} setOpen={setCmdk} />
      <main id="main" className={loading ? "pointer-events-none h-screen overflow-hidden" : ""}>
        <AnimatePresence mode="wait">
          <Suspense fallback={null}>
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<Home />} />
              <Route path="/products" element={<Products />} />
              <Route path="/products/:slug" element={<ProductDetail />} />
              <Route path="/services" element={<Services />} />
              <Route path="/services/:slug" element={<ServiceDetail />} />
              <Route path="/work" element={<Work />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/blog" element={<Journal />} />
              <Route path="/blog/:slug" element={<ArticlePage />} />
              <Route path="/journal" element={<Navigate to="/blog" replace />} />
              <Route path="/journal/:slug" element={<BlogSlugRedirect />} />
              <Route path="/process" element={<Process />} />
              <Route path="/careers" element={<Careers />} />
              <Route path="/privacy" element={<Legal />} />
              <Route path="/terms" element={<Legal />} />
              <Route path="/locations/mumbai" element={<Mumbai />} />
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </AnimatePresence>
      </main>
      <Footer />
      <CookieNotice />
      <Toaster position="bottom-right" theme={theme} toastOptions={{ style: { borderRadius: "12px" } }} />
    </>
  );
};

export default function App() {
  const themeState = useThemeState();
  const [adminToken, setAdminToken] = useState(null);
  useLenis();
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    if (reduced) window.__lenis?.destroy?.();
  }, [reduced]);

  return (
    <ErrorBoundary>
      <ThemeCtx.Provider value={themeState}>
        <AdminAuthCtx.Provider value={{ token: adminToken, setToken: setAdminToken, logout: () => setAdminToken(null) }}>
          <BrowserRouter>
            <Shell />
          </BrowserRouter>
        </AdminAuthCtx.Provider>
      </ThemeCtx.Provider>
    </ErrorBoundary>
  );
}
