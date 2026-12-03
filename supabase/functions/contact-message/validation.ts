export const contactRecipient = "info@aidetector.cx";
export const contactSender = "AIDetector.cx <noreply@aidetector.cx>";
const topics = new Set(["support", "billing", "feature", "partnership", "press", "other"]);
export type ContactInput = { name: string; email: string; category: string; subject: string; message: string; requestId: string };
export function validateContact(input: unknown): ContactInput | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const record = input as Record<string, unknown>;
  if (record.website !== undefined && record.website !== "") return null;
  const field = (k: string, max: number) => typeof record[k] === "string" && (record[k] as string).length <= max ? (record[k] as string).trim() : null;
  const name = field("name", 100), email = field("email", 254), category = field("category", 30), subject = field("subject", 150), message = field("message", 4000), requestId = field("requestId", 36);
  if (!name || !email || !category || subject === null || !message || !requestId || message.length < 10 || !topics.has(category)) return null;
  if (/[\r\n\x00-\x1f\x7f]/.test(name + email + subject) || !/^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/.test(email) || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestId)) return null;
  return { name, email, category, subject, message, requestId };
}
export function buildMessage(form: ContactInput): string {
  return ["Website contact enquiry (unverified sender)", "Name: " + form.name, "Email: " + form.email, "Topic: " + form.category, "Subject: " + (form.subject || "(none)"), "", form.message].join("\n");
}
