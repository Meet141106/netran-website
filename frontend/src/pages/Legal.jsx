import { useLocation } from "react-router-dom";
import { Reveal, SectionHead } from "../components/fx";
import SeoHead from "../components/SeoHead";
import { SITE } from "../data/content";

const OPERATOR = "Netran, operated by Meet Patel, Mumbai, India";
const UPDATED = "Last updated: 29 November 2026";

const PRIVACY = [
  {
    h: "Who we are",
    p: `${OPERATOR}. When you contact us, join a waitlist or subscribe to the newsletter, the data controller is the studio itself. You can reach us at ${SITE.email} for any privacy question — we reply within 24 hours.`,
  },
  {
    h: "What we collect",
    p: "Contact/quote form: your name, email, company (optional), service type, budget band, timeline, project details and any file you attach. Waitlist and newsletter: your email address and the product you asked about. We do not collect payment details, government IDs, or sensitive personal data on this site.",
  },
  {
    h: "Why we collect it",
    p: "To reply to your enquiry, scope your project, hold your waitlist slot and send the newsletter you asked for. That's the full list. We do not sell, rent or trade your information, and we do not run third-party advertising trackers.",
  },
  {
    h: "Cookies",
    p: "A small number of functional cookies and local storage: your theme preference, whether you've seen the preloader, your cookie choice, and your game high score. The cookie notice lets you accept or decline; declining keeps only the strictly necessary items.",
  },
  {
    h: "Third parties",
    p: "Form submissions are stored in our database and an email notification is sent to the studio through an email delivery provider. Our AI playground sends the idea you type to a language-model provider to generate a plan. These processors handle data only to deliver the service, under their own privacy terms.",
  },
  {
    h: "Retention",
    p: "Enquiry records are kept while your project or conversation is active, then pruned periodically. Newsletter and waitlist emails are kept until you unsubscribe or ask us to delete them.",
  },
  {
    h: "Your rights",
    p: `Email ${SITE.email} to see what we hold about you, correct it, export it, or have it deleted. We act on requests within 24–48 hours. You can also unsubscribe from the newsletter from any issue.`,
  },
  {
    h: "Security",
    p: "Access to submissions is restricted to the studio, credentials are stored in environment secrets, and the site is served over HTTPS. No method is perfect, but we treat your data the way we'd want ours treated.",
  },
];

const TERMS = [
  {
    h: "The short version",
    p: "This site shows Netran's products and services. Everything here is informational; submitting a form starts a conversation, not a contract. Any project is governed by a separate written agreement we both sign before work begins.",
  },
  {
    h: "Content accuracy",
    p: "We label samples honestly. Items marked “Sample product” or “Sample project” are illustrative. Metrics on the site (Mumbai base, 24-hour replies, free first consultation) are commitments we keep, not marketing garnish.",
  },
  {
    h: "Quotes, pricing and payment",
    p: "Quotes are given in writing after a free consultation and are flat: the agreed number does not change mid-project unless the scope changes by mutual agreement. Payment terms (milestones, methods, currency) are set in the project agreement.",
  },
  {
    h: "Intellectual property",
    p: "On full payment, the deliverables we build for you — code, designs, documentation — are 100% yours. Netran retains the right to reuse general techniques, non-confidential know-how, and to showcase the work unless you ask us not to. Pre-existing tools and open-source components stay under their own licenses.",
  },
  {
    h: "NDAs and confidentiality",
    p: "We're happy to sign an NDA before you share anything sensitive. Confidential information you share with us is used only for your project and never disclosed to third parties.",
  },
  {
    h: "The 24-hour promise",
    p: "We reply to every enquiry within 24 hours. Support clients with an active agreement get the response times written into their agreement.",
  },
  {
    h: "Acceptable use",
    p: "Don't misuse the site or its forms: no spam, no attempts to breach security, no scraping that degrades service for others. The AI playground is for genuine product ideas, not for generating harmful or unlawful content.",
  },
  {
    h: "Liability",
    p: "The site is provided as-is. To the maximum extent permitted by law, Netran is not liable for indirect or consequential losses arising from use of this website. Liability for paid work is governed by the project agreement.",
  },
  {
    h: "Governing law",
    p: `These terms are governed by the laws of India, with courts at Mumbai having jurisdiction. Questions: ${SITE.email}.`,
  },
];

const Legal = () => {
  const { pathname } = useLocation();
  const isPrivacy = pathname.includes("privacy");
  const title = isPrivacy ? "Privacy policy" : "Terms of service";
  const sections = isPrivacy ? PRIVACY : TERMS;

  return (
    <main id="top" className="mx-auto max-w-3xl px-5 pb-24 pt-32 lg:px-8" data-testid="legal-page">
      <SeoHead
        title={`${title} — Netran Studio`}
        description={
          isPrivacy
            ? "Privacy policy for Netran Studio (netran.in) covering enquiries, newsletter subscriptions, and data handling."
            : "Terms of service for Netran Studio (netran.in), operated by Meet Patel in Mumbai, India."
        }
        path={isPrivacy ? "/privacy" : "/terms"}
      />
      <SectionHead
        as="h1"
        eyebrow="legal"
        lines={[title]}
        desc={`${UPDATED}. Written in plain language because legal pages shouldn't need a lawyer to read.`}
      />
      <div className="mt-12 space-y-4" data-testid="legal-body">
        {sections.map((s, i) => (
          <Reveal key={s.h} delay={Math.min(i * 0.03, 0.2)}>
            <section className="card-surface p-6 sm:p-7" data-testid={`legal-section-${i}`}>
              <h2 className="font-display text-lg font-bold tracking-tight">{s.h}</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{s.p}</p>
            </section>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-8">
        <p className="label-mono text-[10px] text-muted-foreground">
          {OPERATOR} ·{" "}
          <a href={`mailto:${SITE.email}?subject=Project%20Enquiry`} className="underline hover:text-peri">
            {SITE.email}
          </a>
        </p>
      </Reveal>
    </main>
  );
};

export default Legal;
