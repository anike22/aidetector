import { createServiceClient, reserveEntitlement, finalizeReservation, getTimezone } from '../_shared/entitlements.ts';
import { analyzeRefinedText } from '../_shared/refined-native/index.ts';

const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info, x-timezone, x-idempotency-key', 'Content-Type': 'application/json' };
const reply = (status: number, payload: unknown) => new Response(JSON.stringify(payload), { status, headers });
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (req.method !== 'POST') return reply(405, { success: false, error: 'Method not allowed' });
  const db = createServiceClient();
  const timezone = getTimezone(req);
  let reservationId: string | null = null;
  try {
    // Extension has always required a connected account. Never fall back from an invalid JWT to a guest.
    const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
    if (!token) return reply(401, { success: false, error: 'Sign in to continue' });
    const { data: { user }, error: authError } = await db.auth.getUser(token);
    if (authError || !user) return reply(401, { success: false, error: 'Reconnect your account' });
    const body = await req.json().catch(() => null);
    const text = typeof body?.text === 'string' ? body.text.trim() : '';
    const words = text ? text.split(/\s+/u).length : 0;
    if (text.length < 30) return reply(400, { success: false, error: 'Enter at least 30 characters for detection' });
    if (words > 1200 || text.length > 50000) return reply(400, { success: false, errorCode: 'WORD_LIMIT_EXCEEDED', error: 'Chrome extension checks are limited to 1,200 words and 50,000 characters.' });
    const entitlement = await reserveEntitlement(db, { userId: user.id, guestId: null, featureSlug: 'ai_detector', creditsCost: 1, unitQuantity: words, timezone, idempotencyKey: req.headers.get('x-idempotency-key'), metadata: { source: 'chrome-extension', mode: 'dual', text_length: text.length } });
    if (!entitlement.allowed || !entitlement.reservationId) return reply(entitlement.allowed ? 503 : 403, { success: false, error: entitlement.reason || 'Access limit reached', errorCode: entitlement.errorCode, upgrade_required: !entitlement.allowed, remaining: entitlement.dailyRemaining ?? entitlement.remainingCredits, reset_at: entitlement.resetAt });
    reservationId = entitlement.reservationId;
    const analysis = await analyzeRefinedText(text);
    const result = await finalizeReservation(db, { reservationId, outcome: 'success', timezone, metadata: { source: 'chrome-extension', engine: analysis.engine } });
    if (!result.finalized) throw Error('Reservation settlement unavailable');
    reservationId = null;
    return reply(200, { success: true, analysis, usage: { plan: entitlement.plan, reset_at: entitlement.resetAt, credits_remaining: result.newBalance } });
  } catch {
    if (reservationId) await finalizeReservation(db, { reservationId, outcome: 'failed', errorReason: 'refined_native_failed', timezone }).catch(() => {});
    return reply(503, { success: false, error: 'AI analysis is temporarily unavailable. No detection result was generated.' });
  }
});
