import { useState } from "react";
import { toast } from "sonner";
import { Check, ArrowRight } from "lucide-react";

/* Shared pitch form — used by Careers. Stores as an enquiry and emails Meet. */
const PitchForm = ({ role = "" }) => {
  const [form, setForm] = useState({ name: "", email: "", link: "", pitch: "" });
  const [state, setState] = useState("idle");
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return toast.error("Your name, please.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return toast.error("A valid email so the reply finds you.");
    if (form.pitch.trim().length < 10) return toast.error("Give the pitch a little more — one honest sentence works.");
    setState("loading");
    try {
      const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
      await fetch(`${API}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          company: form.link.trim() || undefined,
          service_type: role ? `Collaboration — ${role}` : "Collaboration pitch",
          budget: "Collaboration",
          timeline: "Open",
          details: `${form.pitch.trim()}${form.link.trim() ? `\n\nPortfolio / link: ${form.link.trim()}` : ""}`,
        }),
      });
      setState("done");
      toast.success("Pitch sent. Meet replies within 24 hours.");
    } catch {
      setState("idle");
      toast.error("The send hit a rapid. Try again — or email contact@netran.in directly.");
    }
  };

  if (state === "done")
    return (
      <div className="flex flex-col items-center gap-3 py-8 text-center" data-testid="pitch-success">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-peri/15 text-peri"><Check size={24} /></span>
        <p className="font-display text-xl font-extrabold">Pitch received.</p>
        <p className="max-w-xs text-sm text-muted-foreground">A reply lands in your inbox within 24 hours. Talk soon.</p>
      </div>
    );

  return (
    <form onSubmit={submit} className="space-y-4" data-testid="pitch-form">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="pf-name" className="label-mono mb-2 block text-[10px] text-muted-foreground">name *</label>
          <input id="pf-name" data-testid="pitch-name" value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Your name" className="field" />
        </div>
        <div>
          <label htmlFor="pf-email" className="label-mono mb-2 block text-[10px] text-muted-foreground">email *</label>
          <input id="pf-email" data-testid="pitch-email" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="you@example.com" className="field" />
        </div>
      </div>
      <div>
        <label htmlFor="pf-link" className="label-mono mb-2 block text-[10px] text-muted-foreground">portfolio / github / link</label>
        <input id="pf-link" data-testid="pitch-link" value={form.link} onChange={(e) => set("link", e.target.value)} placeholder="https://…" className="field" />
      </div>
      <div>
        <label htmlFor="pf-pitch" className="label-mono mb-2 block text-[10px] text-muted-foreground">your pitch *</label>
        <textarea id="pf-pitch" data-testid="pitch-pitch" rows={4} value={form.pitch} onChange={(e) => set("pitch", e.target.value)} placeholder="What you build, what you'd love to work on at Netran, and one thing you shipped that you're proud of." className="field resize-none" />
      </div>
      <button data-testid="pitch-submit" disabled={state === "loading"} className="btn-primary w-full px-6 py-3.5 text-sm sm:w-auto">
        {state === "loading" ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <>Send the pitch <ArrowRight size={14} /></>}
      </button>
    </form>
  );
};

export default PitchForm;
