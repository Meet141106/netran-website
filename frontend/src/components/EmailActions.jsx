import { useState } from "react";
import { Check, Copy, ExternalLink, Mail } from "lucide-react";
import { toast } from "sonner";
import { SITE } from "../data/content";
import { trackEmailClick } from "../utils/analytics";

export const MAILTO_URL = `mailto:${SITE.email}?subject=Project%20Enquiry`;
export const GMAIL_COMPOSE_URL =
  "https://mail.google.com/mail/?view=cm&fs=1&to=contact%40netran.in&su=Project%20Enquiry";

export const EmailActions = ({
  primaryLabel = SITE.email,
  primaryVariant = "inline", // "inline" | "button"
  prefix = null,
  showIcon = true,
  centered = false,
  compact = false,
  testIdPrefix = "email",
}) => {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setCopied(true);
      toast.success(`${SITE.email} copied to clipboard.`);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      toast.error(`Copy failed — email ${SITE.email}`);
    }
  };

  return (
    <div
      className={`flex flex-wrap items-center gap-x-3 gap-y-2 ${
        centered ? "justify-center" : ""
      }`}
    >
      <a
        href={MAILTO_URL}
        onClick={trackEmailClick}
        data-testid={`${testIdPrefix}-mailto-link`}
        aria-label={`Email ${SITE.email} with subject Project Enquiry`}
        className={
          primaryVariant === "button"
            ? "btn-ghost px-5 py-2.5 text-sm"
            : `${compact ? "text-xs" : "label-mono"} inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-peri focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-peri rounded`
        }
      >
        {showIcon && <Mail size={compact ? 12 : 13} className="text-peri" aria-hidden="true" />}
        {prefix && <span>{prefix}</span>}
        <span className={primaryVariant === "inline" ? "underline decoration-border underline-offset-4 hover:decoration-peri" : ""}>
          {primaryLabel}
        </span>
      </a>

      <a
        href={GMAIL_COMPOSE_URL}
        target="_blank"
        rel="noopener noreferrer"
        data-testid={`${testIdPrefix}-gmail-link`}
        aria-label={`Open Gmail to compose an email to ${SITE.email}`}
        className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground/85 transition-colors hover:text-peri focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-peri rounded"
      >
        <span>Open in Gmail</span>
        <ExternalLink size={11} aria-hidden="true" />
      </a>

      <button
        type="button"
        onClick={copyEmail}
        data-testid={`${testIdPrefix}-copy-btn`}
        aria-label={copied ? `${SITE.email} copied` : `Copy ${SITE.email}`}
        className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground/85 transition-colors hover:text-peri focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-peri rounded"
      >
        {copied ? (
          <>
            <Check size={11} className="text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
          </>
        ) : (
          <>
            <Copy size={11} aria-hidden="true" />
            <span>Copy</span>
          </>
        )}
      </button>
    </div>
  );
};
