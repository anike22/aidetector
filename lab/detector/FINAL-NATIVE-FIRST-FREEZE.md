# Final engine laboratory freeze — 2026-12-06

Decision: retain original Balanced 2.5.1 and isolated MeDo as the authoritative modes. Neither Gemini nor OpenAI may alter native results. Optional paired, redacted V1 linguistic evidence is retained as an explicitly authorized laboratory experiment only; no live provider calls are enabled by default. V3 is rejected for production, not deleted. Watermark verification deferred. No fitted calibration weights, no accuracy claims or changes to false-positive/false-negative thresholds.

Evidence: V3 live run https://github.com/anike22/aidetector/actions/runs/47641668717 on 15 fresh documents: Balanced 9/15, MeDo 11/15, Gemini 1/15, OpenAI 5/15. MeDo flagged all 10 AI-derived examples but also flagged 2/5 human examples and abstained on 2/5. Balanced missed 4/5 refined AI examples. Gemini abstained on 14/15. OpenAI had 4 invalid responses and identified no AI examples. These results are developmental, not general accuracy; no demonstrated gain from combining engines.

Original source baseline 461e78d6009d3a5b1d0ff2b5c52221b85e112486. Preserve all previous V1/V2/V3 and pilot commits. No production release, no master merge, no Vercel deployment, no Supabase modification, no further paid requests or experimental changes without explicit reopening by the owner. Actual calibration and native accuracy improvements remain deferred because evidence is insufficient and the owner requested a stop. Supporting observations are not human-authorship proof and never suppress AI flags.

The final wrapper is laboratory-only; existing public routes remain unchanged.

## Final targeted non-blocking amendment

The native result is returned before optional provider collection begins. When authorized, the laboratory wrapper returns a separate in-process supportCompletion promise, with initial support.status=pending. Render the native result immediately; do not await or serialize that promise on the primary response path. Only associate its eventual evidence with the original submission; ignore stale completions. If either API is unavailable, rejects, times out, lacks credentials or budget, supporting evidence becomes unavailable while the original result remains unchanged. Both providers are required only for optional paired evidence. No partial evidence, fallback scores, retries, or provider overrides. The existing bounded limiter remains unchanged. No durable asynchronous delivery or production UI integration is claimed. No additional paid calls. Freeze remains in effect.
