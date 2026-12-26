const keys = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  ...(import.meta.env.VITE_ALLOW_GCLID === "true" ? ["gclid"] : []),
];
const url = new URL(location.href);
let attribution: Record<string, string> = {};
try {
  attribution = JSON.parse(sessionStorage.getItem("vivaa-attribution") || "{}");
} catch {}
for (const key of keys) {
  const value = url.searchParams.get(key);
  if (value) attribution[key] = value.slice(0, 200);
}
try {
  sessionStorage.setItem("vivaa-attribution", JSON.stringify(attribution));
} catch {}
declare global {
  interface Window {
    dataLayer: unknown[];
  }
}
export function track(event: string, intent?: string) {
  (window.dataLayer ||= []).push({
    event,
    project: "VIVAA",
    ...(intent ? { intent } : {}),
  });
}
export function scrollToEnquiry(intent: string) {
  const form = document.querySelector<HTMLFormElement>("#enquiry-form");
  if (!form) return;
  form.dataset.intent = intent;
  track("enquiry_click", intent);
  if (["brochure_request", "callback_request"].includes(intent)) track(intent);
  form.scrollIntoView({
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "instant"
      : "smooth",
    block: "center",
  });
  form
    .querySelector<HTMLInputElement>("[name=name]")
    ?.focus({ preventScroll: true });
  form.animate(
    [{ outline: "3px solid #bc9a54" }, { outline: "3px solid transparent" }],
    { duration: 1200 },
  );
}
export async function submitLead(form: HTMLFormElement) {
  const fields = Object.fromEntries(new FormData(form));
  const response = await fetch(import.meta.env.VITE_LEAD_API || "/api/leads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...fields,
      consent: fields.consent === "on",
      intent: form.dataset.intent || "register_interest",
      landingUrl: location.origin + location.pathname,
      attribution: Object.fromEntries(
        keys.filter((k) => attribution[k]).map((k) => [k, attribution[k]]),
      ),
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok || (await response.json()).accepted !== true)
    throw Error("Submission failed");
  track("lead_submit_success", form.dataset.intent || "register_interest");
}
