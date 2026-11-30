export const CONTACT_EMAIL = import.meta.env?.VITE_CONTACT_EMAIL || "azatspektr88@gmail.com";
export const CONTACT_ENDPOINT =
  import.meta.env?.VITE_CONTACT_ENDPOINT || `https://formsubmit.co/ajax/${CONTACT_EMAIL}`;

export interface FeedbackEmailPayload {
  name?: string;
  contact?: string;
  topicLabel: string;
  tool?: string;
  message: string;
  locale?: string;
  page?: string;
  honeypot?: string;
}

function isValidEmailAddress(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function buildMailtoHref(payload: FeedbackEmailPayload): string {
  const subject = `[Toolboxi.uz] ${payload.topicLabel}${payload.tool ? ` — ${payload.tool}` : ""}`;
  const body = [
    payload.name ? `Name: ${payload.name}` : "",
    payload.contact ? `Contact: ${payload.contact}` : "",
    `Topic: ${payload.topicLabel}`,
    payload.tool ? `Tool: ${payload.tool}` : "",
    payload.page ? `Page: ${payload.page}` : "",
    "",
    payload.message,
  ]
    .filter((line, idx, arr) => line !== "" || (idx > 0 && arr[idx - 1] !== ""))
    .join("\n");

  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildSubmissionBody(payload: FeedbackEmailPayload): Record<string, string> {
  const cleanContact = (payload.contact || "").trim();
  const cleanName = (payload.name || "").trim() || "Toolboxi.uz visitor";
  const subject = `[Toolboxi.uz] ${payload.topicLabel}${payload.tool ? ` — ${payload.tool}` : ""}`;

  const body: Record<string, string> = {
    name: cleanName,
    contact: cleanContact || "not specified",
    topic: payload.topicLabel,
    message: payload.message.trim(),
    locale: payload.locale || "ru",
    _subject: subject,
    _template: "table",
    _captcha: "false",
    _honey: payload.honeypot || "",
  };

  if (payload.tool) body.tool = payload.tool;
  if (payload.page) body.page = payload.page;
  if (isValidEmailAddress(cleanContact)) {
    body.email = cleanContact;
    body._replyto = cleanContact;
  }

  return body;
}

export async function sendFeedbackEmail(
  payload: FeedbackEmailPayload,
  fetchImpl: typeof fetch = fetch,
): Promise<{ ok: boolean; error?: string }> {
  // Honeypot anti-spam trap: silently accept if filled by a bot
  if (payload.honeypot && payload.honeypot.trim().length > 0) {
    return { ok: true };
  }

  const body = buildSubmissionBody(payload);
  const res = await fetchImpl(CONTACT_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    return { ok: false, error: `HTTP ${res.status}` };
  }

  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const json = (await res.json()) as { success?: boolean | string; message?: string };
    if (json.success === false || json.success === "false") {
      return { ok: false, error: json.message || "Submission rejected" };
    }
  }

  return { ok: true };
}
