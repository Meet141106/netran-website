let initialized = false;

export function initAnalytics() {
  if (initialized || typeof window === "undefined") return;
  const measurementId = process.env.REACT_APP_GA4_MEASUREMENT_ID;
  if (!measurementId) return;
  initialized = true;

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function gtag() { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", measurementId);

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(script);
}

export function trackEvent(name, params = {}) {
  try {
    if (typeof window !== "undefined" && typeof window.gtag === "function") {
      window.gtag("event", name, params);
    }
  } catch {
    // Never break UI interactions if analytics is blocked
  }
}

export const trackContactSubmit = () => trackEvent("contact_form_submit");
export const trackEmailClick = () => trackEvent("email_click", { email: "contact@netran.in" });
export const trackPhoneClick = () => trackEvent("phone_click", { phone: "+918369201414" });
export const trackServiceCtaClick = (serviceSlug) =>
  trackEvent("service_cta_click", { service_slug: serviceSlug });
