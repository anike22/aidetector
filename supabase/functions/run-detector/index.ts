import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import {
  createServiceClient,
  resolveAuthUserOrGuest,
  reserveEntitlement,
  finalizeReservation,
  getTimezone,
} from "../_shared/entitlements.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-timezone, x-guest-id, x-visitor-id, x-idempotency-key',
};

const EXTENSION_WORD_LIMIT = 1200;
const EXTENSION_ORIGIN = 'chrome-extension://bipkiipijfoiigmlbcgkcaoimeffhala';
const jsonHeaders = { ...corsHeaders, 'Content-Type': 'application/json' };
class ProviderFailure extends Error {
  constructor(readonly exhausted: boolean, readonly daily = false) { super('AI provider unavailable'); }
}
function providerFailure(status: number, data: any) {
  const code = [data?.error?.code, data?.error?.status, data?.error?.type].filter(Boolean).join(' ');
  const details = JSON.stringify(data?.error || {});
  const daily = /per.?day|daily.{0,40}(quota|limit)|requestsperday|tokensperday/i.test(details);
  return new ProviderFailure(daily || /insufficient_quota|credit_balance_exhausted|RESOURCE_EXHAUSTED/i.test(code) && !/per.?minute|per.?second|requestsperminute|tokensperminute/i.test(details), daily);
}
function parseDetection(value: string): any {
  const match = value.match(/\{[\s\S]*\}/);
  if (!match) throw new ProviderFailure(false);
  let data: any;
  try { data = JSON.parse(match[0]); } catch { throw new ProviderFailure(false); }
  if (!data || !['aiProbability', 'confidenceScore', 'perplexityScore', 'burstinessScore'].every(
    key => typeof data[key] === 'number' && Number.isFinite(data[key]) && data[key] >= 0 && data[key] <= 100
  ) || !['Low', 'Medium', 'High', 'Critical'].includes(data.riskLevel) ||
    !['humanEvidence', 'aiEvidence'].every(key => Array.isArray(data[key]) && data[key].every((item: unknown) => typeof item === 'string'))) {
    throw new ProviderFailure(false);
  }
  return data;
}
async function callOpenAI(prompt: string, apiKey: string) {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.2,
      response_format: { type: 'json_object' },
    }),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw providerFailure(res.status, data);
  return data?.choices?.[0]?.message?.content || '';
}
async function callGemini(prompt: string, apiKey: string) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey
    },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.2,
      }
    })
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw providerFailure(response.status, data);
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  let reservationId: string | null = null;
  const supabase = createServiceClient();
  const timezone = getTimezone(req);
  const idempotencyKey = req.headers.get('x-idempotency-key') || null;

  try {
    const { user, guestId, isApiKey } = await resolveAuthUserOrGuest(supabase, req);
    const body = await req.json().catch(() => ({}));
    const { text, type = 'text', mode = 'balanced' } = body;
    const isExtension = body.source === 'chrome-extension' || req.headers.get('origin') === EXTENSION_ORIGIN;

    if (type === 'text' && (typeof text !== 'string' || !text.trim())) {
      return new Response(JSON.stringify({ error: 'Text is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (isExtension && type === 'text' && text.trim().split(/\s+/).length > EXTENSION_WORD_LIMIT) {
      return new Response(JSON.stringify({ success: false, errorCode: 'WORD_LIMIT_EXCEEDED', error: 'Chrome extension checks are limited to 1,200 words. Please shorten your text and try again.' }), { status: 400, headers: jsonHeaders });
    }

    // 1. Authoritative Server Entitlement & Atomic Reservation
    const entitlement = await reserveEntitlement(supabase, {
      userId: user?.id || null,
      guestId,
      featureSlug: 'ai_detector',
      creditsCost: 1,
      unitQuantity: Math.max(1, String(text || '').trim().split(/\s+/).filter(Boolean).length),
      timezone,
      idempotencyKey,
      metadata: { text_length: text?.length || 0, mode, type, isApiKey },
    });

    if (!entitlement.allowed) {
      return new Response(
        JSON.stringify({
          error: isExtension && entitlement.dailyRemaining === 0 && ['free', 'guest'].includes(entitlement.plan) ? 'Your free checks for today are exhausted. Please try again after your daily allowance resets.' : entitlement.reason || 'Access limit reached',
          reason: entitlement.reason,
          errorCode: entitlement.errorCode,
          upgrade_required: true,
          remaining: entitlement.dailyRemaining ?? entitlement.remainingCredits,
          daily_remaining: entitlement.dailyRemaining,
          daily_limit: entitlement.dailyLimit,
          credits_balance: entitlement.remainingCredits,
          plan: entitlement.plan,
          reset_at: entitlement.resetAt,
        }),
        {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    reservationId = entitlement.reservationId;

    // 2. Fetch configured system API keys
    let systemKeys: Record<string, string> = {};
    try {
      const { data } = await supabase.from('system_api_keys').select('provider, key_value').eq('status', 'active');
      if (data) data.forEach((k: any) => { systemKeys[k.provider] = k.key_value; });
    } catch (_e) {}

    // The existing Gemini key is retained until an explicitly configured paid key is supplied.
    const geminiKey = Deno.env.get('GEMINI_PAID_API_KEY') || systemKeys['gemini'] || Deno.env.get('GEMINI_API_KEY');
    const routingV2 = Deno.env.get('DETECTOR_ROUTING_V2_ENABLED') === 'true';
    const publicPlan = ['free', 'guest'].includes(entitlement.plan);
    // Only an administrator-verified, privacy-approved promotional-credit provider
    // can be selected as a cost-free first attempt. A key name alone proves nothing.
    const promotionalKey = routingV2 && Deno.env.get('DETECTOR_OPENAI_PROMO_VERIFIED') === 'true'
      ? Deno.env.get('OPENAI_FREE_API_KEY')
      : undefined;
    // Unpaid Gemini is intentionally not used for arbitrary public submissions:
    // confidential content and regional eligibility cannot be established here.
    // Public paid fallback in V2 remains disabled pending atomic budget enforcement.
    // A separate explicitly designated key is required for the extension's free-credit fallback.
    // Do not route free extension traffic onto an existing paid API key automatically.
    const openAIKey = isExtension
      ? Deno.env.get('OPENAI_FREE_API_KEY')
      : systemKeys['openai'] || Deno.env.get('OPENAI_API_KEY');

    if (!geminiKey && !openAIKey && !promotionalKey) {
      if (reservationId) {
        await finalizeReservation(supabase, {
          reservationId,
          outcome: 'failed',
          errorReason: 'AI provider not configured',
          timezone,
        });
      }
      return new Response(
        JSON.stringify({
          success: false,
          error: 'AI service temporarily unavailable. Please try again later.',
        }),
        { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (type === 'text') {
      const prompt = `You are an expert AI detection system. Analyze the following text and determine the probability that it was generated by AI.
Also provide a confidence score, risk level (Low, Medium, High, Critical), perplexity score (0-100), and burstiness score (0-100).
Return ONLY a valid JSON object with the following keys:
- aiProbability (0-100)
- confidenceScore (0-100)
- riskLevel (Low, Medium, High, Critical)
- perplexityScore (0-100)
- burstinessScore (0-100)
- humanEvidence (array of strings, e.g., ["Personal anecdote", "Emotional language"])
- aiEvidence (array of strings, e.g., ["Repetitive sentence structure", "Robotic tone"])

Text: ${isExtension ? text : text.substring(0, 5000)}
`;

      let resultData: any;
      const providers: Array<() => Promise<string>> = [];
      if (routingV2) {
        // Pro/paid subscribers retain priority access to the existing paid Gemini model.
        // Public users use verified promotional credit first; paid public fallback is
        // intentionally not activated until an atomic, persistent budget gate exists.
        if (publicPlan) {
          if (promotionalKey) providers.push(() => callOpenAI(prompt, promotionalKey));
        } else {
          if (geminiKey) providers.push(() => callGemini(prompt, geminiKey));
          if (promotionalKey) providers.push(() => callOpenAI(prompt, promotionalKey));
        }
      } else {
        // Backward-compatible path while V2 is staged and credentials are verified.
        if (geminiKey) providers.push(() => callGemini(prompt, geminiKey));
        if (openAIKey && (isExtension || !geminiKey)) providers.push(() => callOpenAI(prompt, openAIKey));
      }
      const failures: unknown[] = [];
      for (const provider of providers) {
        try {
          resultData = parseDetection(await provider());
          break;
        } catch (error) {
          failures.push(error);
        }
      }
      if (!resultData) {
        const exhausted = failures.length > 0 && failures.every(
          error => error instanceof ProviderFailure && error.exhausted
        );
        const freePool = exhausted && publicPlan;
        const dailyPool = freePool && failures.every(error => error instanceof ProviderFailure && error.daily);
        const capacityTitle = dailyPool ? 'Free capacity reached for today.' : 'Free capacity reached for now.';
        const capacityDetail = dailyPool
          ? 'High demand has used up our shared free pool. Free checks reopen when daily capacity resets, or you can View Plans for more access.'
          : 'High demand has used up our shared free pool. Please try again when capacity becomes available, or View Plans for more access.';
        if (reservationId) {
          await finalizeReservation(supabase, {
            reservationId, outcome: 'failed',
            errorReason: exhausted ? 'AI provider capacity exhausted' : 'AI provider unavailable or invalid response',
            timezone,
          });
          reservationId = null;
        }
        return new Response(JSON.stringify({
          success: false,
          errorCode: freePool ? 'FREE_AI_CAPACITY_EXHAUSTED' : 'AI_PROVIDER_UNAVAILABLE',
          ...(freePool ? { title: capacityTitle, detail: capacityDetail } : {}),
          error: freePool
            ? capacityTitle + ' ' + capacityDetail
            : 'AI analysis is temporarily unavailable. Please try again later.',
        }), { status: exhausted ? 429 : 503, headers: jsonHeaders });
      }

      const sentences = text.split(/[.!?]+/).filter(Boolean);

      // 3. Commit reservation on success
      if (reservationId) {
        await finalizeReservation(supabase, {
          reservationId,
          outcome: 'success',
          metadata: { aiProbability: resultData.aiProbability || 0, riskLevel: resultData.riskLevel || 'Low' },
          timezone,
        });
      }

      return new Response(JSON.stringify({
        success: true,
        aiProbability: resultData.aiProbability || 0,
        confidenceScore: resultData.confidenceScore || 0,
        riskLevel: resultData.riskLevel || 'Low',
        sentences: sentences.map((s: string) => ({
          text: s.trim(),
          aiProbability: resultData.aiProbability || 0,
          perplexityScore: resultData.perplexityScore || 0,
          burstinessScore: resultData.burstinessScore || 0,
        })),
        paragraphTimeline: [{ aiProbability: resultData.aiProbability || 0 }],
        humanEvidence: { score: 100 - (resultData.aiProbability || 0), indicators: resultData.humanEvidence || [] },
        aiEvidence: { score: resultData.aiProbability || 0, indicators: resultData.aiEvidence || [] },
        usage: {
          plan: entitlement.plan,
          daily_remaining: entitlement.dailyRemaining !== null ? Math.max(0, entitlement.dailyRemaining - 1) : null,
          credits_remaining: entitlement.remainingCredits,
          reset_at: entitlement.resetAt,
        }
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    return new Response(JSON.stringify({ error: 'Unsupported detection type' }), { status: 400, headers: corsHeaders });
  } catch (error: any) {
    if (reservationId) {
      await finalizeReservation(supabase, {
        reservationId,
        outcome: 'failed',
        errorReason: error.message,
        timezone,
      });
    }
    return new Response(JSON.stringify({ message: error.message }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});