import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Download, LogOut, Mail, Monitor, RefreshCw, Search, Send, Smartphone, Users, Inbox, X, CheckCircle2, AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  AdminAuthError,
  downloadAdminCsv,
  fetchAdminEnquiries,
  fetchAdminOverview,
  fetchAdminSubscribers,
  patchAdminEnquiry,
  sendAdminCampaign,
  useAdminAuth,
} from "../lib/adminApi";
import SeoHead from "../components/SeoHead";

const ENQUIRY_STATUSES = ["All", "New", "Contacted", "In Progress", "Closed"];
const UPDATE_STATUSES = ["New", "Contacted", "In Progress", "Closed"];
const SUB_STATUSES = ["All", "active", "unsubscribed"];

const STATUS_BADGE = {
  New: "border-peri/40 bg-peri/10 text-peri",
  Contacted: "border-cyan-500/30 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300",
  "In Progress": "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  Closed: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  active: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  unsubscribed: "border-border bg-muted text-muted-foreground",
};

const fmtDate = (iso) => {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));
  } catch {
    return iso;
  }
};

const AdminDashboard = () => {
  const { token, logout } = useAdminAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState(null);

  // Enquiries state
  const [enquiries, setEnquiries] = useState([]);
  const [enqStatus, setEnqStatus] = useState("All");
  const [enqQuery, setEnqQuery] = useState("");
  const [selectedEnq, setSelectedEnq] = useState(null);
  const [editStatus, setEditStatus] = useState("New");
  const [editNotes, setEditNotes] = useState("");
  const [savingEnq, setSavingEnq] = useState(false);

  // Subscribers state
  const [subscribers, setSubscribers] = useState([]);
  const [subStatus, setSubStatus] = useState("All");
  const [subQuery, setSubQuery] = useState("");

  // Campaign composer state
  const [campSubject, setCampSubject] = useState("");
  const [campHeading, setCampHeading] = useState("");
  const [campBody, setCampBody] = useState("");
  const [campCtaText, setCampCtaText] = useState("");
  const [campCtaUrl, setCampCtaUrl] = useState("");
  const [previewMode, setPreviewMode] = useState("desktop");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [sendingCamp, setSendingCamp] = useState(false);
  const [campResult, setCampResult] = useState(null);

  const handleAuthErr = useCallback(
    (err) => {
      if (err instanceof AdminAuthError) {
        toast.error("Session expired or invalid token.");
        logout();
        navigate("/admin/login", { replace: true });
        return true;
      }
      return false;
    },
    [logout, navigate]
  );

  const loadAll = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [ov, enq, sub] = await Promise.all([
        fetchAdminOverview(token),
        fetchAdminEnquiries(token, { status: enqStatus, q: enqQuery }),
        fetchAdminSubscribers(token, { status: subStatus, q: subQuery }),
      ]);
      setOverview(ov);
      setEnquiries(enq.items || []);
      setSubscribers(sub.items || []);
    } catch (err) {
      if (!handleAuthErr(err)) toast.error(err.message || "Failed to load admin data.");
    } finally {
      setLoading(false);
    }
  }, [token, enqStatus, enqQuery, subStatus, subQuery, handleAuthErr]);

  useEffect(() => {
    document.title = "Admin Dashboard — Netran";
    if (!token) {
      navigate("/admin/login", { replace: true });
      return;
    }
    loadAll();
    return () => {
      document.title = "Netran — Building AI products from India.";
    };
  }, [token, navigate, loadAll]);

  const openEnquiry = (item) => {
    setSelectedEnq(item);
    setEditStatus(item.status || "New");
    setEditNotes(item.notes || "");
  };

  const saveEnquiry = async (e) => {
    e.preventDefault();
    if (!selectedEnq) return;
    setSavingEnq(true);
    try {
      const res = await patchAdminEnquiry(token, selectedEnq.id, {
        status: editStatus,
        notes: editNotes,
      });
      setSelectedEnq(res.enquiry);
      toast.success("Enquiry updated.");
      await loadAll();
    } catch (err) {
      if (!handleAuthErr(err)) toast.error(err.message || "Update failed.");
    } finally {
      setSavingEnq(false);
    }
  };

  const handleExport = async (path, filename) => {
    try {
      await downloadAdminCsv(token, path, filename);
      toast.success(`Exported ${filename}`);
    } catch (err) {
      if (!handleAuthErr(err)) toast.error(err.message || "Export failed.");
    }
  };

  const openCampaignConfirm = (e) => {
    e.preventDefault();
    if (campSubject.trim().length < 3) return toast.error("Enter a campaign subject (min 3 chars).");
    if (!campHeading.trim() || !campBody.trim()) return toast.error("Enter both heading and body.");
    if (campCtaUrl.trim() && !campCtaUrl.trim().toLowerCase().startsWith("https://")) {
      return toast.error("CTA URL must start with https://");
    }
    if ((overview?.newsletter?.active || 0) === 0) {
      return toast.error("No active subscribers to send to.");
    }
    setConfirmOpen(true);
  };

  const executeCampaignSend = async () => {
    if (sendingCamp) return;
    setSendingCamp(true);
    try {
      const res = await sendAdminCampaign(token, {
        subject: campSubject.trim(),
        heading: campHeading.trim(),
        body: campBody.trim(),
        cta_text: campCtaText.trim() || null,
        cta_url: campCtaUrl.trim() || null,
      });
      setCampResult(res);
      setConfirmOpen(false);
      toast.success(`Sent to ${res.sent_count} of ${res.targeted} active subscribers.`);
    } catch (err) {
      if (!handleAuthErr(err)) toast.error(err.message || "Campaign send failed.");
    } finally {
      setSendingCamp(false);
    }
  };

  if (!token) return null;

  const activeCount = overview?.newsletter?.active ?? 0;
  const batchLimit = overview?.batch_limit ?? 100;
  const recipientCount = Math.min(activeCount, batchLimit);

  return (
    <main className="mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:px-8" data-testid="admin-dashboard">
      <SeoHead title="Admin Dashboard — Netran" description="Netran internal admin dashboard." path="/admin" noindex />
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="label-mono text-[10px] text-peri">netran_db • contact@netran.in</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight">Admin Dashboard</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadAll}
            disabled={loading}
            data-testid="admin-refresh-btn"
            className="btn-ghost px-4 py-2 text-xs"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate("/admin/login", { replace: true });
            }}
            data-testid="admin-logout-btn"
            className="btn-ghost px-4 py-2 text-xs"
          >
            <LogOut size={13} /> Sign out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Admin sections">
        {[
          ["overview", "Overview", Inbox],
          ["enquiries", `Enquiries (${overview?.enquiries?.total ?? 0})`, Mail],
          ["subscribers", `Subscribers (${overview?.newsletter?.total ?? 0})`, Users],
          ["campaign", "Campaign Composer", Send],
        ].map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            data-testid={`admin-tab-${id}`}
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
              tab === id
                ? "border-peri bg-peri/15 text-peri"
                : "border-border text-muted-foreground hover:border-peri/50 hover:text-foreground"
            }`}
          >
            <Icon size={13} /> {label}
          </button>
        ))}
      </div>

      {/* OVERVIEW TAB */}
      {tab === "overview" && (
        <section className="mt-8 space-y-8" data-testid="admin-overview-section">
          <div>
            <h2 className="label-mono text-xs text-muted-foreground">enquiries</h2>
            <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {[
                ["Total Enquiries", overview?.enquiries?.total ?? 0],
                ["New", overview?.enquiries?.new ?? 0],
                ["Contacted", overview?.enquiries?.contacted ?? 0],
                ["In Progress", overview?.enquiries?.in_progress ?? 0],
                ["Closed", overview?.enquiries?.closed ?? 0],
              ].map(([label, val]) => (
                <div key={label} className="card-surface p-5">
                  <p className="label-mono text-[10px] text-muted-foreground">{label}</p>
                  <p className="mt-2 font-display text-3xl font-extrabold text-foreground">{val}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="label-mono text-xs text-muted-foreground">newsletter — the mumbai dispatch</h2>
            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                ["Total Subscribers", overview?.newsletter?.total ?? 0],
                ["Active Subscribers", overview?.newsletter?.active ?? 0],
                ["Unsubscribed", overview?.newsletter?.unsubscribed ?? 0],
              ].map(([label, val]) => (
                <div key={label} className="card-surface p-5">
                  <p className="label-mono text-[10px] text-muted-foreground">{label}</p>
                  <p className="mt-2 font-display text-3xl font-extrabold text-foreground">{val}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ENQUIRIES TAB */}
      {tab === "enquiries" && (
        <section className="mt-8 space-y-5" data-testid="admin-enquiries-section">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 flex-wrap items-center gap-2">
              <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="search"
                  value={enqQuery}
                  onChange={(e) => setEnqQuery(e.target.value)}
                  placeholder="Search name, email, subject…"
                  aria-label="Search enquiries"
                  data-testid="admin-enquiries-search"
                  className="field py-2 pl-9 text-xs"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ENQUIRY_STATUSES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={enqStatus === s}
                    onClick={() => setEnqStatus(s)}
                    className={`label-mono rounded-full border px-3 py-1.5 text-[10px] ${
                      enqStatus === s ? "border-peri bg-peri/15 text-peri" : "border-border text-muted-foreground"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleExport("/admin/enquiries/export", "netran-enquiries.csv")}
              data-testid="admin-export-enquiries"
              className="btn-ghost px-4 py-2 text-xs"
            >
              <Download size={13} /> Export CSV
            </button>
          </div>

          {enquiries.length === 0 ? (
            <div className="card-surface p-10 text-center text-sm text-muted-foreground">
              {loading ? "Loading enquiries…" : "No enquiries match your current filter."}
            </div>
          ) : (
            <div className="space-y-3">
              {enquiries.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openEnquiry(item)}
                  data-testid={`admin-enquiry-row-${item.id}`}
                  className="card-surface block w-full p-5 text-left transition-colors hover:border-peri/50"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-base font-bold text-foreground">{item.name}</span>
                        <span className="text-xs text-muted-foreground">{item.email}</span>
                        {item.phone && <span className="text-xs text-muted-foreground">• {item.phone}</span>}
                      </div>
                      <p className="mt-1 text-xs font-medium text-peri">
                        {item.subject || item.service_type} · {item.budget} · {item.timeline}
                      </p>
                      <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{item.details}</p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-2">
                      <span className={`label-mono rounded-full border px-2.5 py-1 text-[10px] ${STATUS_BADGE[item.status] || STATUS_BADGE.New}`}>
                        {item.status || "New"}
                      </span>
                      <span className="text-[11px] text-muted-foreground">{fmtDate(item.created_at)}</span>
                      <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          {item.email_sent ? <CheckCircle2 size={11} className="text-emerald-500" /> : <AlertCircle size={11} className="text-amber-500" />}
                          Owner
                        </span>
                        <span className="inline-flex items-center gap-1">
                          {item.ack_sent ? <CheckCircle2 size={11} className="text-emerald-500" /> : <AlertCircle size={11} className="text-amber-500" />}
                          Ack
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* SUBSCRIBERS TAB */}
      {tab === "subscribers" && (
        <section className="mt-8 space-y-5" data-testid="admin-subscribers-section">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 flex-wrap items-center gap-2">
              <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
                <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="search"
                  value={subQuery}
                  onChange={(e) => setSubQuery(e.target.value)}
                  placeholder="Search subscriber email…"
                  aria-label="Search subscribers"
                  data-testid="admin-subscribers-search"
                  className="field py-2 pl-9 text-xs"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SUB_STATUSES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={subStatus === s}
                    onClick={() => setSubStatus(s)}
                    className={`label-mono rounded-full border px-3 py-1.5 text-[10px] ${
                      subStatus === s ? "border-peri bg-peri/15 text-peri" : "border-border text-muted-foreground"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleExport("/admin/newsletter/export", "netran-subscribers.csv")}
              data-testid="admin-export-subscribers"
              className="btn-ghost px-4 py-2 text-xs"
            >
              <Download size={13} /> Export CSV
            </button>
          </div>

          {subscribers.length === 0 ? (
            <div className="card-surface p-10 text-center text-sm text-muted-foreground">
              {loading ? "Loading subscribers…" : "No subscribers found."}
            </div>
          ) : (
            <div className="card-surface overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border text-xs text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3 font-medium">Email</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">Subscribed</th>
                    <th className="px-5 py-3 font-medium">Welcome Email</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {subscribers.map((s) => (
                    <tr key={s.id || s.email}>
                      <td className="px-5 py-3.5 font-medium text-foreground">{s.email}</td>
                      <td className="px-5 py-3.5">
                        <span className={`label-mono rounded-full border px-2.5 py-0.5 text-[10px] ${STATUS_BADGE[s.status || "active"]}`}>
                          {s.status || "active"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-muted-foreground">{fmtDate(s.created_at)}</td>
                      <td className="px-5 py-3.5 text-xs text-muted-foreground">
                        {s.confirmation_sent ? "Sent" : "Not sent"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* CAMPAIGN COMPOSER TAB */}
      {tab === "campaign" && (
        <section className="mt-8 grid gap-8 lg:grid-cols-2" data-testid="admin-campaign-section">
          <form onSubmit={openCampaignConfirm} className="card-surface space-y-4 p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">Compose Dispatch</h2>
              <span className="label-mono rounded-full border border-peri/30 bg-peri/10 px-3 py-1 text-[10px] text-peri">
                {recipientCount} active recipient{recipientCount === 1 ? "" : "s"} (max {batchLimit})
              </span>
            </div>

            <div>
              <label className="label-mono mb-1.5 block text-[10px] text-muted-foreground" htmlFor="camp-subject">subject *</label>
              <input id="camp-subject" data-testid="camp-subject" value={campSubject} onChange={(e) => setCampSubject(e.target.value)} placeholder="The Mumbai Dispatch — Monthly Update" className="field" />
            </div>
            <div>
              <label className="label-mono mb-1.5 block text-[10px] text-muted-foreground" htmlFor="camp-heading">email heading *</label>
              <input id="camp-heading" data-testid="camp-heading" value={campHeading} onChange={(e) => setCampHeading(e.target.value)} placeholder="What we shipped this month" className="field" />
            </div>
            <div>
              <label className="label-mono mb-1.5 block text-[10px] text-muted-foreground" htmlFor="camp-body">email body *</label>
              <textarea id="camp-body" data-testid="camp-body" rows={6} value={campBody} onChange={(e) => setCampBody(e.target.value)} placeholder="Write your update here…" className="field resize-y" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-mono mb-1.5 block text-[10px] text-muted-foreground" htmlFor="camp-cta-text">optional CTA text</label>
                <input id="camp-cta-text" value={campCtaText} onChange={(e) => setCampCtaText(e.target.value)} placeholder="Read the blog post" className="field" />
              </div>
              <div>
                <label className="label-mono mb-1.5 block text-[10px] text-muted-foreground" htmlFor="camp-cta-url">optional CTA URL (https://)</label>
                <input id="camp-cta-url" value={campCtaUrl} onChange={(e) => setCampCtaUrl(e.target.value)} placeholder="https://netran.in/blog" className="field" />
              </div>
            </div>

            {campResult && (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-700 dark:text-emerald-300" data-testid="camp-result">
                Targeted: <strong>{campResult.targeted}</strong> · Sent: <strong>{campResult.sent_count}</strong> · Failed: <strong>{campResult.failed_count}</strong>
              </div>
            )}

            <button type="submit" disabled={sendingCamp} data-testid="camp-review-btn" className="btn-primary w-full py-3 text-sm">
              <Send size={14} /> Review &amp; Send ({recipientCount} active)
            </button>
          </form>

          {/* Live Email Preview */}
          <div className="card-surface flex flex-col p-6">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <span className="label-mono text-xs text-muted-foreground">live email preview</span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setPreviewMode("desktop")}
                  className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs ${previewMode === "desktop" ? "border-peri bg-peri/15 text-peri" : "border-border text-muted-foreground"}`}
                >
                  <Monitor size={12} /> Desktop
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode("mobile")}
                  className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs ${previewMode === "mobile" ? "border-peri bg-peri/15 text-peri" : "border-border text-muted-foreground"}`}
                >
                  <Smartphone size={12} /> Mobile
                </button>
              </div>
            </div>

            <div className="mt-5 flex flex-1 justify-center overflow-auto rounded-xl bg-muted/50 p-4">
              <div className={`w-full overflow-hidden rounded-xl border border-border bg-white text-slate-900 shadow-sm transition-all ${previewMode === "mobile" ? "max-w-[340px]" : "max-w-[560px]"}`}>
                <div className="flex items-center justify-between border-b-2 border-indigo-600 bg-[#0b0f14] px-5 py-4 text-white">
                  <span className="font-bold tracking-tight">netran</span>
                  <span className="text-[10px] uppercase tracking-widest text-slate-400">Mumbai, India</span>
                </div>
                <div className="p-6">
                  <p className="text-xs text-slate-500">Subject: {campSubject || "Your campaign subject"}</p>
                  <h3 className="mt-2 text-lg font-bold text-slate-900">{campHeading || "Email heading"}</h3>
                  <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                    {campBody || "Your email body preview will appear here."}
                  </div>
                  {campCtaText && campCtaUrl && (
                    <span className="mt-5 inline-block rounded-full bg-indigo-600 px-5 py-2 text-xs font-semibold text-white">
                      {campCtaText}
                    </span>
                  )}
                </div>
                <div className="border-t border-slate-200 bg-slate-50 px-6 py-4 text-[11px] text-slate-500">
                  You received this update because you subscribed to The Mumbai Dispatch on netran.in. <span className="text-indigo-600 underline">Unsubscribe</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Enquiry Detail Modal */}
      {selectedEnq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" data-testid="admin-enquiry-modal">
          <div className="card-surface max-h-[90vh] w-full max-w-xl overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <p className="label-mono text-[10px] text-peri">enquiry {selectedEnq.id}</p>
                <h2 className="mt-1 font-display text-xl font-bold">{selectedEnq.name}</h2>
                <p className="text-xs text-muted-foreground">{selectedEnq.email} {selectedEnq.phone ? `• ${selectedEnq.phone}` : ""}</p>
              </div>
              <button type="button" onClick={() => setSelectedEnq(null)} aria-label="Close detail" className="rounded-full p-1 text-muted-foreground hover:text-foreground">
                <X size={18} />
              </button>
            </div>

            <div className="mt-4 space-y-2 text-sm">
              <p><strong className="text-muted-foreground">Subject:</strong> {selectedEnq.subject || selectedEnq.service_type}</p>
              <p><strong className="text-muted-foreground">Service:</strong> {selectedEnq.service_type} ({selectedEnq.budget}, {selectedEnq.timeline})</p>
              {selectedEnq.company && <p><strong className="text-muted-foreground">Company:</strong> {selectedEnq.company}</p>}
              <p><strong className="text-muted-foreground">Submitted:</strong> {fmtDate(selectedEnq.created_at)}</p>
              <div className="rounded-xl border border-border bg-muted/40 p-3.5 text-sm leading-relaxed">
                {selectedEnq.details}
              </div>
            </div>

            <form onSubmit={saveEnquiry} className="mt-5 space-y-4 border-t border-border pt-4">
              <div>
                <label className="label-mono mb-1.5 block text-[10px] text-muted-foreground" htmlFor="edit-status">status</label>
                <select id="edit-status" value={editStatus} onChange={(e) => setEditStatus(e.target.value)} className="field">
                  {UPDATE_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="label-mono mb-1.5 block text-[10px] text-muted-foreground" htmlFor="edit-notes">internal notes</label>
                <textarea id="edit-notes" rows={3} value={editNotes} onChange={(e) => setEditNotes(e.target.value)} placeholder="Add internal notes…" className="field" />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setSelectedEnq(null)} className="btn-ghost px-4 py-2 text-xs">Cancel</button>
                <button type="submit" disabled={savingEnq} data-testid="admin-enquiry-save" className="btn-primary px-5 py-2 text-xs">
                  {savingEnq ? "Saving…" : "Save changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Campaign Confirmation Modal */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" data-testid="camp-confirm-modal">
          <div className="card-surface w-full max-w-md p-6 shadow-2xl">
            <h2 className="font-display text-xl font-bold">Confirm Newsletter Send</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              You are about to send <strong>"{campSubject}"</strong> to <strong>{recipientCount}</strong> active subscriber{recipientCount === 1 ? "" : "s"}. Unsubscribed users are excluded and an unsubscribe link is included automatically.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" disabled={sendingCamp} onClick={() => setConfirmOpen(false)} className="btn-ghost px-4 py-2 text-xs">Cancel</button>
              <button type="button" disabled={sendingCamp} onClick={executeCampaignSend} data-testid="camp-confirm-send" className="btn-primary px-5 py-2 text-xs">
                {sendingCamp ? "Sending…" : "Confirm & Send"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default AdminDashboard;
