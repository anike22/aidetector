import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { validateContact, buildMessage, contactRecipient, contactSender } from "./validation.ts";

const origins = new Set(["https://aidetector.cx", "https://www.aidetector.cx"]);
Deno.serve(async (req) => {
  const origin = req.headers.get("origin") || "";
  const headers = { "Content-Type": "application/json", "Cache-Control": "no-store", "Vary": "Origin", ...(origins.has(origin) ? { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" } : {}) };
  const reply = (status: number, body: Record<string, unknown>) => new Response(JSON.stringify(body), { status, headers });
  if (req.method === "OPTIONS") return origins.has(origin) ? new Response(null, { status: 204, headers }) : reply(403, { error: "Forbidden" });
  if (!origins.has(origin)) return reply(403, { error: "Forbidden" });
  if (req.method !== "POST") return reply(405, { error: "Method not allowed" });
  if (!req.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return reply(415, { error: "Unsupported content type" });
  try {
    // Bound actual bytes, not only the caller-controlled Content-Length.
    const reader = req.body?.getReader();
    if (!reader) return reply(400, { error: "Invalid request" });
    const decoder = new TextDecoder(); let raw = ""; let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 24000) { await reader.cancel(); return reply(413, { error: "Message too large" }); }
      raw += decoder.decode(value, { stream: true });
    }
    raw += decoder.decode();
    let input: unknown;
    try { input = JSON.parse(raw); } catch { return reply(400, { error: "Invalid request" }); }
    const form = validateContact(input);
    if (!form) return reply(400, { error: "Invalid contact details" });
    const key = Deno.env.get("RESEND_API_KEY");
    const url = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!key || !url || !serviceKey) return reply(503, { error: "Contact service unavailable" });
    const supabase = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    // A keyed digest avoids keeping raw submitted email addresses in rate-limit records.
    const signingKey = await crypto.subtle.importKey("raw", new TextEncoder().encode(serviceKey), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const digest = await crypto.subtle.sign("HMAC", signingKey, new TextEncoder().encode(form.email.toLowerCase()));
    const bucket = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
    const { data: allowed, error } = await supabase.rpc("reserve_contact_message", { p_sender_hash: bucket });
    if (error) return reply(503, { error: "Contact service unavailable" });
    if (allowed !== true) return reply(429, { error: "Too many requests" });
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key, "Idempotency-Key": "contact/" + form.requestId },
      body: JSON.stringify({ from: contactSender, to: [contactRecipient], reply_to: form.email, subject: "[Website contact] " + form.category, text: buildMessage(form) }),
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) return reply(502, { error: "Email provider did not accept the message" });
    const result = await res.json();
    if (typeof result?.id !== "string" || !result.id) return reply(502, { error: "Submission not confirmed" });
    return reply(200, { accepted: true });
  } catch {
    // Never log message contents, credentials or provider response bodies.
    return reply(503, { error: "Contact service unavailable" });
  }
});
