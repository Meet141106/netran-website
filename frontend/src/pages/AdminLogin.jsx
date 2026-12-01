import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Lock, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { useAdminAuth, verifyAdminToken } from "../lib/adminApi";
import SeoHead from "../components/SeoHead";

const AdminLogin = () => {
  const { token, setToken } = useAdminAuth();
  const navigate = useNavigate();
  const [input, setInput] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "Admin Login — Netran";
    if (token) navigate("/admin", { replace: true });
    return () => {
      document.title = "Netran — Building AI products from India.";
    };
  }, [token, navigate]);

  const submit = async (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) {
      setError("Enter your admin token.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await verifyAdminToken(trimmed);
      setToken(trimmed);
      setInput("");
      toast.success("Signed in to Netran Admin.");
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-[82vh] max-w-md items-center px-5 pt-28 pb-16" data-testid="admin-login-page">
      <SeoHead title="Admin Login — Netran" description="Netran admin authentication." path="/admin/login" noindex />
      <div className="card-surface w-full p-7 sm:p-9">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-peri/15 text-peri">
            <Lock size={18} />
          </span>
          <div>
            <p className="label-mono text-[10px] text-peri">netran studio</p>
            <h1 className="font-display text-2xl font-extrabold tracking-tight">Admin access</h1>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Enter your <code className="rounded bg-muted px-1.5 py-0.5 text-xs">ADMIN_API_TOKEN</code> to manage enquiries, subscribers, and dispatches. Stored in memory for this session only.
        </p>

        <form onSubmit={submit} className="mt-6 space-y-4" data-testid="admin-login-form">
          <div>
            <label htmlFor="admin-token-input" className="label-mono mb-2 block text-[10px] text-muted-foreground">
              admin token
            </label>
            <div className="relative">
              <input
                id="admin-token-input"
                data-testid="admin-token-input"
                type={show ? "text" : "password"}
                autoComplete="off"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Paste admin token…"
                className="field pr-11"
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                aria-label={show ? "Hide token" : "Show token"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {show ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-300" data-testid="admin-login-error">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            data-testid="admin-login-submit"
            className="btn-primary w-full py-3 text-sm"
          >
            {loading ? "Verifying…" : (
              <>
                Sign in <ArrowRight size={14} />
              </>
            )}
          </button>
        </form>
      </div>
    </main>
  );
};

export default AdminLogin;
