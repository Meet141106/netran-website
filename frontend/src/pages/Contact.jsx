import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Check, Paperclip, X, CalendarClock, MapPin } from "lucide-react";
import { Reveal, SectionHead, Magnetic, SplitLines } from "../components/fx";
import SeoHead from "../components/SeoHead";
import { EmailActions } from "../components/EmailActions";
import { SERVICES, SITE } from "../data/content";
import { postContact, postUpload } from "../lib/api";
import { trackContactSubmit, trackPhoneClick } from "../utils/analytics";

const STEPS = ["What", "Budget", "Timeline", "Details", "You"];
const BUDGETS = ["Under ₹50k", "₹50k – ₹2L", "₹2L – ₹8L", "₹8L+", "Not sure yet"];
const TIMELINES = ["ASAP", "1–2 months", "3–6 months", "Just exploring"];
const SERVICE_TYPES = ["A Netran product", ...SERVICES.slice(0, 10).map((s) => s.title), "Something else"];

const Chip = ({ active, children, onClick, testid }) => (
  <button
    type="button"
    data-testid={testid}
    aria-pressed={active}
    onClick={onClick}
    className={`rounded-full border px-4 py-2.5 text-sm font-medium transition-all duration-200 ${active ? "border-peri bg-peri/15 text-peri shadow-[0_0_18px_rgba(120,112,255,0.25)]" : "border-border text-muted-foreground hover:border-peri/50 hover:text-foreground"}`}
  >
    {children}
  </button>
);

const Success = () => (
  <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="py-10 text-center" data-testid="contact-success">
    <motion.span
      initial={{ scale: 0, rotate: -30 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: "spring", stiffness: 200, damping: 14, delay: 0.15 }}
      className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-peri/15 text-peri shadow-[0_0_50px_rgba(120,112,255,0.4)]"
    >
      <Check size={34} strokeWidth={3} />
    </motion.span>
    <h2 className="mt-8 font-display text-3xl font-extrabold tracking-tightest">It's on Meet's desk.</h2>
    <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
      A reply lands in your inbox within 24 hours — usually much faster. Talk soon.
    </p>
    <div className="mt-8 flex flex-wrap justify-center gap-3">
      <EmailActions
        primaryLabel="Or email directly"
        primaryVariant="button"
        showIcon={false}
        centered
        testIdPrefix="success-email"
      />
    </div>
  </motion.div>
);

const Contact = () => {
  const [step, setStep] = useState(0);
  const [data, setData] = useState({ service_type: "", budget: "", timeline: "", details: "", name: "", email: "", company: "", attachment: "", attachment_id: "" });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [fileName, setFileName] = useState("");
  const fileRef = useRef(null);

  const set = (k, v) => setData((d) => ({ ...d, [k]: v }));

  const validate = () => {
    const e = {};
    if (step === 0 && !data.service_type) e.service_type = "Pick what you need — 'Something else' works too.";
    if (step === 1 && !data.budget) e.budget = "A rough band is enough.";
    if (step === 2 && !data.timeline) e.timeline = "When should this be live?";
    if (step === 3) {
      if (data.details.trim().length < 10) e.details = "Tell us a little more — one honest sentence works.";
      if (data.details.length > 4000) e.details = "That's a novel — keep it under 4000 characters and share the rest on the call.";
    }
    if (step === 4) {
      if (data.name.trim().length < 2) e.name = "Your name, so we know who's paddling with us.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) e.email = "A valid email — it's how the 24-hour reply finds you.";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => {
    if (!validate()) return;
    if (step < 4) {
      setStep(step + 1);
      return;
    }
    submit();
  };

  const submit = async () => {
    setSending(true);
    try {
      await postContact(data);
      trackContactSubmit();
      setSent(true);
    } catch {
      toast.error("The send hit a rapid. Try again — or email us directly.");
    }
    setSending(false);
  };

  const onFile = async (file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Max 5 MB — send bigger files by email.");
      return;
    }
    setUploading(true);
    try {
      const res = await postUpload(file);
      setData((d) => ({ ...d, attachment: res.filename, attachment_id: res.id || "" }));
      setFileName(file.name);
      toast.success("Attachment added.");
    } catch {
      toast.error("Upload failed — you can still send the form and attach by email.");
    }
    setUploading(false);
  };

  const canAdvance = !sending && !uploading;

  return (
    <main id="top" className="mx-auto max-w-7xl px-5 pb-24 pt-32 lg:px-8" data-testid="contact-page">
      <SeoHead
        title="Contact Netran Studio — Start a Web, Mobile or AI Project"
        description="Start a project with Netran in Mumbai, India. Book a free 30-minute consultation or email contact@netran.in."
        path="/contact"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://netran.in/" },
            { "@type": "ListItem", position: 2, name: "Contact", item: "https://netran.in/contact" },
          ],
        }}
      />
      <div className="grid gap-14 lg:grid-cols-[1fr_1.25fr]">
        <div>
          <SectionHead
            as="h1"
            eyebrow="contact"
            lines={["Start the run."]}
            desc="Five quick questions — no logins, no cold-call maze. Everything goes straight to Meet."
          />
          <div className="mt-10 space-y-4 text-sm" data-testid="contact-aside">
            {[
              { icon: CalendarClock, k: "Free first consultation", v: "30 minutes, no pitch deck" },
              { icon: Check, k: "Response time", v: "Within 24 hours, guaranteed" },
              { icon: MapPin, k: "Studio", v: `${SITE.location} — ${SITE.handle}` },
            ].map((r) => (
              <div key={r.k} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-peri/15 text-peri"><r.icon size={16} /></span>
                <div>
                  <p className="font-semibold">{r.k}</p>
                  <p className="text-muted-foreground">{r.v}</p>
                </div>
              </div>
            ))}
            <div className="pt-2 space-y-2" data-testid="contact-direct-email">
              <EmailActions prefix="prefer email?" testIdPrefix="contact-direct" />
              <p className="text-xs text-muted-foreground">
                Phone / WhatsApp:{" "}
                <a href={SITE.telHref} onClick={trackPhoneClick} className="font-medium text-foreground underline decoration-border underline-offset-4 hover:text-peri hover:decoration-peri">
                  {SITE.phone}
                </a>
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-card p-6 sm:p-10" data-testid="contact-form-card">
          <AnimatePresence mode="wait">
            {sent ? (
              <Success key="success" />
            ) : (
              <motion.div key="form" exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.3 }}>
                {/* progress */}
                <div className="flex items-center gap-2" data-testid="contact-progress">
                  {STEPS.map((s, i) => (
                    <div key={s} className="flex flex-1 flex-col gap-2">
                      <span className={`h-1 rounded-full transition-all duration-500 ${i <= step ? "bg-peri" : "bg-border"}`} />
                      <span className={`label-mono hidden text-[9px] sm:block ${i === step ? "text-peri" : "text-muted-foreground/50"}`}>{s}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-8 min-h-[300px]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={step}
                      initial={{ opacity: 0, x: 30 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -30 }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    >
                      {step === 0 && (
                        <div>
                          <h2 className="font-display text-2xl font-extrabold tracking-tightest">What do you need built?</h2>
                          <p className="mt-1.5 text-sm text-muted-foreground">Pick the closest — we'll sharpen it on the call.</p>
                          <div className="mt-6 flex flex-wrap gap-2">
                            {SERVICE_TYPES.map((t) => (
                              <Chip key={t} testid={`contact-type-${t.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`} active={data.service_type === t} onClick={() => set("service_type", t)}>{t}</Chip>
                            ))}
                          </div>
                        </div>
                      )}
                      {step === 1 && (
                        <div>
                          <h2 className="font-display text-2xl font-extrabold tracking-tightest">What's the budget band?</h2>
                          <p className="mt-1.5 text-sm text-muted-foreground">Honest bands get honest scopes. "Not sure yet" is a perfectly good answer.</p>
                          <div className="mt-6 flex flex-wrap gap-2">
                            {BUDGETS.map((b) => (
                              <Chip key={b} testid={`contact-budget-${b.replace(/[^a-z0-9]+/gi, "-")}`} active={data.budget === b} onClick={() => set("budget", b)}>{b}</Chip>
                            ))}
                          </div>
                        </div>
                      )}
                      {step === 2 && (
                        <div>
                          <h2 className="font-display text-2xl font-extrabold tracking-tightest">When do you need it live?</h2>
                          <div className="mt-6 flex flex-wrap gap-2">
                            {TIMELINES.map((t) => (
                              <Chip key={t} testid={`contact-timeline-${t.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`} active={data.timeline === t} onClick={() => set("timeline", t)}>{t}</Chip>
                            ))}
                          </div>
                        </div>
                      )}
                      {step === 3 && (
                        <div>
                          <h2 className="font-display text-2xl font-extrabold tracking-tightest">Tell us about it.</h2>
                          <p className="mt-1.5 text-sm text-muted-foreground">The problem, the users, the dream. Rough is fine.</p>
                          <textarea
                            data-testid="contact-details-input"
                            rows={5}
                            maxLength={4000}
                            value={data.details}
                            onChange={(e) => set("details", e.target.value)}
                            placeholder="We run trek rentals in Rishikesh and bookings happen over WhatsApp…"
                            className="field mt-5 resize-none"
                          />
                          {errors.details && <p className="mt-2 text-xs text-red-400" data-testid="contact-error-details">{errors.details}</p>}
                          <div className="mt-4 flex items-center gap-3">
                            <input ref={fileRef} type="file" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
                            <button type="button" data-testid="contact-attach-btn" onClick={() => fileRef.current?.click()} className="btn-ghost px-4 py-2.5 text-xs">
                              <Paperclip size={13} /> {uploading ? "Uploading…" : "Attach a file (optional, 5 MB)"}
                            </button>
                            {fileName && (
                              <span className="label-mono flex items-center gap-2 text-[10px] text-muted-foreground" data-testid="contact-file-name">
                                {fileName}
                                <button type="button" aria-label="Remove attachment" onClick={() => { setFileName(""); setData((d) => ({ ...d, attachment: "", attachment_id: "" })); }} className="text-muted-foreground hover:text-red-400"><X size={12} /></button>
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                      {step === 4 && (
                        <div>
                          <h2 className="font-display text-2xl font-extrabold tracking-tightest">Where does the reply go?</h2>
                          <div className="mt-6 grid gap-4 sm:grid-cols-2">
                            <div>
                              <label className="label-mono mb-2 block text-[10px] text-muted-foreground" htmlFor="cf-name">name *</label>
                              <input id="cf-name" data-testid="contact-name-input" value={data.name} onChange={(e) => set("name", e.target.value)} placeholder="Your name" className="field" />
                              {errors.name && <p className="mt-1.5 text-xs text-red-400" data-testid="contact-error-name">{errors.name}</p>}
                            </div>
                            <div>
                              <label className="label-mono mb-2 block text-[10px] text-muted-foreground" htmlFor="cf-company">company / project</label>
                              <input id="cf-company" data-testid="contact-company-input" value={data.company} onChange={(e) => set("company", e.target.value)} placeholder="Optional" className="field" />
                            </div>
                            <div className="sm:col-span-2">
                              <label className="label-mono mb-2 block text-[10px] text-muted-foreground" htmlFor="cf-email">email *</label>
                              <input id="cf-email" data-testid="contact-email-input" type="email" value={data.email} onChange={(e) => set("email", e.target.value)} placeholder="you@example.com" className="field" />
                              {errors.email && <p className="mt-1.5 text-xs text-red-400" data-testid="contact-error-email">{errors.email}</p>}
                            </div>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* nav */}
                <div className="mt-8 flex items-center justify-between border-t border-border pt-6">
                  <button
                    data-testid="contact-back-btn"
                    onClick={() => setStep(Math.max(0, step - 1))}
                    disabled={step === 0}
                    className="btn-ghost px-4 py-2.5 text-sm disabled:invisible"
                  >
                    <ArrowLeft size={14} /> Back
                  </button>
                  <Magnetic>
                    <button data-testid="contact-next-btn" onClick={next} disabled={!canAdvance} className="btn-primary px-6 py-3 text-sm">
                      {step === 4 ? (sending ? "Sending…" : "Send it downstream") : "Continue"} <ArrowRight size={14} />
                    </button>
                  </Magnetic>
                </div>
                {step === 4 && <p className="label-mono mt-4 text-center text-[9px] text-muted-foreground">your details go to Meet only — never a newsletter without asking</p>}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* socials strip */}
      <Reveal className="mt-16">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface px-6 py-5" data-testid="contact-socials">
          <span className="label-mono text-muted-foreground">find the studio as {SITE.handle} — everywhere</span>
          <div className="flex flex-wrap gap-2">
            {SITE.socials.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" data-testid={`contact-social-${s.label.toLowerCase()}`} className="label-mono rounded-full border border-border px-3.5 py-1.5 text-[10px] text-muted-foreground transition-colors hover:border-peri hover:text-peri">
                {s.label}
              </a>
            ))}
          </div>
        </div>
      </Reveal>
    </main>
  );
};

export default Contact;
