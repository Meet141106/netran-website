import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { Twitter, Instagram, Linkedin, Youtube, Facebook, Github, MapPin, Send, Check } from "lucide-react";
import { Wordmark, ShardMark, Reveal } from "./fx";
import { EmailActions } from "./EmailActions";
import { SITE, SERVICES } from "../data/content";
import { postNewsletter } from "../lib/api";
import { trackPhoneClick } from "../utils/analytics";

const ICONS = { twitter: Twitter, instagram: Instagram, linkedin: Linkedin, youtube: Youtube, facebook: Facebook, github: Github };

export const MumbaiClock = ({ className = "" }) => {
  const [time, setTime] = useState(() =>
    new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "Asia/Kolkata" }).format(new Date())
  );
  useEffect(() => {
    const t = setInterval(() => setTime(new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "Asia/Kolkata" }).format(new Date())), 1000);
    return () => clearInterval(t);
  }, []);
  return <span className={`font-mono tabular-nums ${className}`} data-testid="mumbai-clock">{time} IST</span>;
};

const Newsletter = () => {
  const [email, setEmail] = useState("");
  const [state, setState] = useState("idle");

  const submit = async (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("That email doesn't look right — try again?");
      return;
    }
    setState("loading");
    try {
      await postNewsletter({ email });
      setState("done");
      toast.success("You're in. The Dispatch arrives once a month.");
    } catch {
      setState("idle");
      toast.error("Couldn't subscribe. Check the connection and retry.");
    }
  };

  if (state === "done")
    return (
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex items-center gap-2 text-sm text-peri" data-testid="newsletter-success">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-peri/20"><Check size={13} /></span>
        Subscribed. See you in the Dispatch.
      </motion.div>
    );

  return (
    <form onSubmit={submit} className="flex max-w-sm gap-2" data-testid="newsletter-form">
      <input
        data-testid="newsletter-email-input"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
        aria-label="Email for the newsletter"
        className="field flex-1 py-2.5"
      />
      <button data-testid="newsletter-submit-btn" disabled={state === "loading"} className="btn-primary px-4 py-2.5" aria-label="Subscribe">
        {state === "loading" ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Send size={14} />}
      </button>
    </form>
  );
};

const Footer = () => {
  return (
    <footer className="relative overflow-hidden border-t border-border bg-surface" data-testid="footer">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[720px] -translate-x-1/2 rounded-full bg-peri/10 blur-[120px]" />
      <div className="mx-auto max-w-7xl px-5 pb-7 pt-10 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <Wordmark size={24} testid="footer-logo" />
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Building AI products from India. Apps, games, SaaS — and client builds we're proud to sign.
            </p>
            <div className="mt-4 flex gap-2">
              {SITE.socials.map((s) => {
                const Icon = ICONS[s.icon];
                return (
                  <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`${s.label} — ${SITE.handle}`} data-testid={`footer-social-${s.label.toLowerCase()}`} className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-all hover:-translate-y-0.5 hover:border-peri hover:text-peri">
                    <Icon size={15} />
                  </a>
                );
              })}
            </div>
          </div>

          <nav aria-label="Site">
            <p className="label-mono text-muted-foreground">Site</p>
            <ul className="mt-3 space-y-1.5 text-sm">
              {[
                ["Products", "/products"], ["Services", "/services"], ["Work", "/work"],
                ["About", "/about"], ["Blog", "/blog"], ["Process", "/process"],
                ["Careers", "/careers"], ["Contact", "/contact"],
              ].map(([label, to]) => (
                <li key={to}><Link to={to} className="text-muted-foreground transition-colors hover:text-peri" data-testid={`footer-link-${label.toLowerCase()}`}>{label}</Link></li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Services">
            <p className="label-mono text-muted-foreground">Popular services</p>
            <ul className="mt-3 space-y-1.5 text-sm">
              {SERVICES.slice(0, 5).map((s) => (
                <li key={s.slug}><Link to={`/services#${s.slug}`} className="text-muted-foreground transition-colors hover:text-peri" data-testid={`footer-service-${s.slug}`}>{s.title}</Link></li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="label-mono text-muted-foreground">The Mumbai Dispatch</p>
            <p className="mt-3 text-sm text-muted-foreground">One email a month: what we shipped, what broke, what we learned. No spam, ever.</p>
            <div className="mt-3"><Newsletter /></div>
            <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
              <MapPin size={13} className="text-peri" />
              <span>{SITE.coords}</span>
              <span className="text-border">|</span>
              <MumbaiClock />
            </div>
          </div>
        </div>

        <Reveal className="mt-8 select-none">
          <div className="relative flex items-center justify-between" aria-hidden="true">
            <span className="font-display text-[11vw] font-extrabold lowercase leading-[0.82] tracking-tightest outline-word lg:text-[8rem]">netran</span>
            <motion.button
              className="absolute right-0 bottom-2 hidden text-peri md:block"
              onClick={() => window.dispatchEvent(new CustomEvent("netran:easteregg"))}
              whileHover={{ rotate: -10, scale: 1.15 }}
              data-testid="footer-easter-egg"
              aria-label="A hidden surprise"
            >
              <ShardMark size={36} />
            </motion.button>
          </div>
        </Reveal>

        <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span data-testid="footer-legal">Netran Studio, operated by Meet Patel, Mumbai, India.</span>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a href={SITE.telHref} onClick={trackPhoneClick} className="transition-colors hover:text-peri">{SITE.phone}</a>
            <EmailActions compact showIcon={false} testIdPrefix="footer-email" />
            <Link to="/privacy" className="transition-colors hover:text-peri">Privacy</Link>
            <Link to="/terms" className="transition-colors hover:text-peri">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
