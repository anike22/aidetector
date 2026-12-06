import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { analyzeRefinedText } from "../_shared/refined-native/index.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-api-key',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
};

// ─── Main handler ─────────────────────────────────────────────────────────────
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  const db = createClient(supabaseUrl, supabaseServiceKey);
  let v1ReservationId: string | null = null;

  try {
    // ── 1. Authenticate — accept Bearer JWT or x-api-key / Bearer aid_xxx ────
    const xApiKey = req.headers.get('x-api-key');
    const authHeader = req.headers.get('authorization') ?? '';
    const bearerToken = authHeader.replace(/^Bearer\s+/i, '').trim();

    const rawKey = xApiKey || (bearerToken.startsWith('aid_') ? bearerToken : null);

    let userId: string | null = null;
    let keyId: string | null = null;

    if (rawKey) {
      // API key authentication
      const { data: keyRow, error: keyErr } = await db
        .from('api_keys')
        .select('id, user_id, owner_user_id, is_active, revoked_at, quota')
        .eq('api_key', rawKey)
        .maybeSingle();

      if (keyErr || !keyRow) {
        return new Response(
          JSON.stringify({ error: 'Invalid API key', code: 'INVALID_API_KEY' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      if (!keyRow.is_active || keyRow.revoked_at) {
        return new Response(
          JSON.stringify({ error: 'API key has been revoked', code: 'KEY_REVOKED' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      userId = keyRow.owner_user_id || keyRow.user_id;
      keyId = keyRow.id;
      if (!userId) {
        return new Response(
          JSON.stringify({ error: 'API key owner not found', code: 'OWNER_NOT_FOUND' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    } else if (bearerToken.startsWith('eyJ')) {
      // JWT authentication (logged-in users via dashboard)
      const { data: { user }, error: authErr } = await db.auth.getUser(bearerToken);
      if (authErr || !user) {
        return new Response(
          JSON.stringify({ error: 'Unauthorized', code: 'UNAUTHORIZED' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      userId = user.id;

    } else {
      return new Response(
        JSON.stringify({ error: 'Missing authentication. Provide x-api-key header or Authorization: Bearer <token>', code: 'AUTH_REQUIRED' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // ── 2. Parse and validate request body ───────────────────────────────────
    let body: any = {};
    try {
      body = await req.json();
    } catch {
      return new Response(
        JSON.stringify({ error: 'Invalid JSON body', code: 'INVALID_BODY' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { text, options = {} } = body;

    if (!text || typeof text !== 'string') {
      return new Response(
        JSON.stringify({ error: 'text field is required and must be a string', code: 'MISSING_TEXT' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const trimmedText = text.trim();
    if (trimmedText.length < 30) {
      return new Response(
        JSON.stringify({ error: 'Text must be at least 30 characters for reliable detection', code: 'TEXT_TOO_SHORT', minimum: 30 }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (trimmedText.length > 50000) {
      return new Response(
        JSON.stringify({ error: 'Text exceeds maximum length of 50,000 characters', code: 'TEXT_TOO_LONG', maximum: 50000 }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { data: billingRows, error: billingError } = await db.rpc('reserve_entitlement_and_credits', {
      p_user_id: userId, p_feature_slug: 'api_access', p_unit_quantity: 1,
      p_idempotency_key: req.headers.get('x-idempotency-key'),
      p_metadata: { endpoint: '/v1/detect', is_api_key: Boolean(rawKey) },
    });
    if (billingError || billingRows?.[0]?.allowed !== true || !billingRows?.[0]?.reservation_id) {
      return new Response(JSON.stringify({ error: billingRows?.[0]?.reason || 'Billing authorization unavailable', code: 'BILLING_REQUIRED' }),
        { status: billingError ? 503 : 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }
    v1ReservationId = billingRows[0].reservation_id;

    // Refined native-first result is authoritative. Do not let a provider override it.
    const startTime = Date.now();
    const analysis = await analyzeRefinedText(trimmedText);
    const balanced = analysis.balanced;
    const overall = balanced.overall;
    const primary = balanced.modelFamilies?.[0];
    const result = {
      engine: analysis.engine,
      aiProbability: overall.aiProbability,
      humanProbability: overall.humanProbability,
      mixedProbability: overall.mixedProbability,
      confidenceScore: overall.confidence,
      riskLevel: overall.riskLevel,
      wordCount: balanced.textSufficiency.wordCount,
      sentenceCount: balanced.sentences.length,
      sentences: balanced.sentences.map(s => ({text: s.text, aiProbability: s.aiProbability, humanProbability: s.humanProbability, mixedProbability: s.mixedProbability, verdict: s.verdict, confidence: s.confidence, explanation: s.explanation, start: s.start, end: s.end})),
      fingerprint: { primaryModel: primary?.family ?? 'Unknown', primaryConfidence: primary?.confidence ?? null },
      // Native statistics are not true language-model perplexity. Do not invent a score.
      metrics: { perplexity: null, burstiness: Math.round(balanced.statisticalProfile.burstiness * 100), aiPatternScore: null, tokenPredictability: Math.round(balanced.statisticalProfile.tokenPredictability * 100) },
      reasoning: balanced.explanation.simple,
      verdict: overall.verdict,
      highSensitivity: analysis.strict,
      support: analysis.support,
    };

    const processingMs = Date.now() - startTime;

    // ── 4. Log usage ─────────────────────────────────────────────────────────
    try {
      // Log request
      await db.from('api_usage_logs').insert({
        user_id: userId,
        api_key_id: keyId,
        endpoint: '/v1/detect',
        method: 'POST',
        status_code: 200,
        tokens_used: Math.ceil(trimmedText.length / 4),
        processing_ms: processingMs,
        request_metadata: {
          wordCount: result.wordCount,
          engine: result.engine,
          options,
        },
      });

      // Increment api_keys counter
      if (keyId) {
        await db.rpc('increment_api_key_usage', { key_id: keyId });
      }
    } catch (_e) {
      // Non-fatal: log errors must not fail the response
    }

    // Settle the reservation for this successful call (exactly once).
    if (v1ReservationId) {
      const { data: settled, error: settleError } = await db.rpc('finalize_credit_reservation', {
        p_reservation_id: v1ReservationId,
        p_outcome: 'success',
        p_metadata: { endpoint: '/v1/detect' },
      });
      if (settleError || settled !== true) throw settleError || new Error('Billing settlement failed');
    }

    // ── 5. Build response ────────────────────────────────────────────────────
    const includeSentences = options.sentences !== false;

    const response = {
      success: true,
      model: 'aidetector-native-first',
      engine: result.engine,
      processingMs,
      data: {
        aiProbability: result.aiProbability,
        humanProbability: result.humanProbability,
        mixedProbability: result.mixedProbability,
        verdict: result.verdict,
        highSensitivity: result.highSensitivity,
        support: result.support,
        confidenceScore: result.confidenceScore,
        riskLevel: result.riskLevel,
        wordCount: result.wordCount,
        sentenceCount: result.sentenceCount,
        fingerprint: result.fingerprint,
        metrics: result.metrics,
        reasoning: result.reasoning,
        ...(includeSentences ? { sentences: result.sentences } : {}),
      },
    };

    return new Response(JSON.stringify(response), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    if (v1ReservationId) {
      await db.rpc('finalize_credit_reservation', {
        p_reservation_id: v1ReservationId,
        p_outcome: 'failed',
        p_error_reason: err?.message || 'v1_detect_failed',
      }).catch(() => {});
    }
    return new Response(
      JSON.stringify({ error: 'Internal server error', message: err.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
