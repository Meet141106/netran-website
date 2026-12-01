import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Compass } from "lucide-react";
import { Magnetic, Reveal } from "../components/fx";
import SeoHead from "../components/SeoHead";
import { SITE } from "../data/content";

const NotFound = () => (
  <main className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-5 text-center" data-testid="notfound-page">
    <SeoHead
      title="Page Not Found (404) — Netran"
      description="The requested page could not be found on netran.in."
      path="/404"
      noindex
    />
    <div className="pointer-events-none absolute left-1/2 top-1/2 h-[400px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-peri/15 blur-[130px]" />
    {/* official Netran app icon, drifting like it lost the river */}
    <motion.img
      src={SITE.assets.appIcon}
      alt=""
      className="relative w-44 cursor-pointer rounded-[22%] drop-shadow-[0_0_50px_rgba(120,112,255,0.45)] sm:w-56"
      initial={{ opacity: 0, y: 24, rotate: -8 }}
      animate={{ opacity: 1, y: 0, rotate: 0 }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ rotate: -4, scale: 1.05 }}
      data-testid="notfound-shards"
    />

    <Reveal delay={0.5}>
      <p className="label-mono mt-8 text-peri">404 — this route runs dry</p>
      <h1 className="mt-4 max-w-lg font-display text-3xl font-extrabold tracking-tightest sm:text-4xl">
        Even the best rafters take a wrong turn sometimes.
      </h1>
      <p className="mx-auto mt-3 max-w-sm text-sm text-muted-foreground">The page you're after doesn't exist — but the current back home is strong.</p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Magnetic>
          <Link to="/" data-testid="notfound-home-btn" className="btn-primary px-6 py-3.5 text-sm"><ArrowLeft size={14} /> Back to the water</Link>
        </Magnetic>
        <Magnetic>
          <Link to="/contact" data-testid="notfound-contact-btn" className="btn-ghost px-6 py-3.5 text-sm"><Compass size={14} /> Get a quote instead</Link>
        </Magnetic>
      </div>
    </Reveal>
  </main>
);

export default NotFound;
