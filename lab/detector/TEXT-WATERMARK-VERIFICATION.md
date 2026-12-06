# Laboratory text watermark verification (2026-12-06)
Mistral documents POST /v1/watermarking/detect, JSON {text}, bearer authentication, and string verdicts "true", "false", or null. Detection is not billed per official documentation. This adapter is a standalone, disabled-by-default laboratory observation and is not imported by the website or paired evidence collector. Live access is not yet tested; a separately authorized Mistral key and a watermarked positive control are needed. No generation request is made or authorized here.

Sources:
- https://docs.mistral.ai/api/endpoint/watermarking
- https://docs.mistral.ai/inference/watermarking/
- https://developers.openai.com/api/docs/guides/content-provenance
- https://www.anthropic.com/news/claude-text-watermark
- https://github.com/google-deepmind/synthid-text

OpenAI textGrain and Claude text detection require approval. Google's public media verifier is not a public free-form text verifier; the reference SynthID code needs matching generation keys. No placeholder verifiers, guessed URLs, or provider credentials are included.

A detected watermark indicates a supported provider's possible involvement, not the fraction of AI-authored words. Negative, inconclusive and unavailable results never establish human authorship. The adapter never changes native scores or authorizes production. Only synthetic/licensed benchmark submissions explicitly authorized for transmission are accepted. No automatic retries, no raw content/credentials/response reasons in returned reports. No paid requests.
