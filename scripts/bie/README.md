# BIE V2 offline research preview • 29 December 2026

Release decision — hold. Only scripts/bie/lab.mjs and this report were added. No website import, customer shadow traffic, new provider, production change or database migration. Branch previews serve V1. Roll back by discarding this branch. No switch can enable an untrained model.

## Audit

PaperTextDetector.tsx imports balancedDetectorService → detectorApi → src/lib/detection/engine.ts. Supabase reserves and settles usage around browser inference. The adapter comment about an Edge Function is misleading. The separate supabase/functions/_shared/detection implementation includes optional Gemini evidence. Neither Gemini nor OpenAI was found in the traced browser scoring path. High-Sensitivity uses aggressiveDetectorService → medoAggressiveRisk. Its score never enters this candidate.

The browser combines language rules, linguistic and statistical features, two classifier packages, passage edits and document consistency. The packages report 1000/186/186 and 2000/465/465 training samples for en/es/ar respectively. Counts do not establish independent provenance. Other languages lack those dedicated weights. Under 20 words the verdict is insufficient with special counting for CJK. Randomness in the scan identifier is separate from scoring.

In engine.ts around lines 200–285 the human-dominant branch can default to AI assistance unless mixed mass is below 10 and adjusted risk below 38. Editing verdicts also use rule thresholds. Sentence continuity can change the verdict independently of displayed AI probability. Trimmed input offsets warrant tests against original uploads. These are plausible mechanisms, not isolated causal estimates.

## Reproduction

Run `node scripts/bie/lab.mjs` from the repository root with Node 24. The loader supplies JSON import attributes and blocks the billing adapter. Raw columns are fixture ID, supplied label, V1 verdict, displayed AI score, MeDo risk.

```
en-human-blog-1 human likely-human 15 73
en-human-academic-1 human mostly-human-ai-assisted 32 90
en-ai-business-1 ai likely-ai 73 90
en-ai-seo-1 ai mostly-human-ai-assisted 22 69
en-mixed-1 mixed likely-ai 67 73
en-humanized-1 humanized-ai mostly-human-ai-assisted 17 90
en-short-1 short insufficient-text 38 75
es-human-1 human mostly-ai-human-edited 45 90
es-ai-1 ai likely-ai 64 90
fr-human-1 human likely-human 28 90
yo-en-mixed-1 mixed mostly-human-ai-assisted 28 80
```

All 11 repeated V1 overall, sentence, paragraph and highlight outputs matched. All 11 MeDo scorer results matched the pre-change digest. This excludes adapter timings, browser rendering and live services. One local run peaked at 212 ms for the slowest of 11 first calls and recorded 104 MB process RSS after repeats. This is neither production P95 nor V2 inference cost.

Repository scoring accepts 8/11. Its binary negative pool includes mixed and short texts. Strictly on four human fixtures two received likely-human, one AI-assisted and one mostly AI. AI-majority false positives 1/4 (Wilson 95% 4.6–69.9%). Fully generated recall 2/3 (20.8–93.9%). Neither mixed fixture received mixed. The single humanized fixture was called mostly human. One short input abstained. These labels lack independently verified provenance. No training or threshold selection used these fixtures.

## Data contract and candidate

Run `node scripts/bie/lab.mjs /private/path/corpus.jsonl` only after provenance review. Keep data outside git. Each JSON line needs text, verified and permitted set to true, provenance, genre, language (primary code), label (human or ai), author, source, topic, cluster and split (train, calibration, validation or test). Train requires fold 0–4. Group by author, original work, topic and near-duplicate cluster before splitting. The loader checks group separation and normalized duplicates. Curators must establish rights, near-duplicate clusters, generator and temporal holdouts independently. Never use customer documents by default.

The lab learns four logistic models per language using V1 scores, lexical/compression measures, style/adjacent overlap and sentence distribution. Five-fold out-of-fold logits feed a logistic stack. Disjoint calibration fits Platt scaling. Validation sets empirical cutoffs with a minimum of 600 eligible human and 100 eligible AI examples. These minima do not certify error bounds. Short, language-mismatched and ambiguous cases can abstain. Test accuracy includes abstentions as misses. ECE uses scored cases only. Omit -1 means full stack and 0–3 remove each block in order. Numeric unit tests only exercise the optimizer. No model artifact has been fitted on verified documents. The binary candidate estimates class membership, never fraction of generated words or sentence authorship.

## Remaining evidence

The 140,000-document target remains open. No independent V2 results, multilingual or regional claims, neural or semantic embedding model, transformed-text specialist, sentence classifier, deployment flag or website integration. Mixed, assisted and transformed content require separate provenance and span annotations. Run blind evaluations on unseen families and dates after freezing the model. Evaluate academic and non-native false positives separately. Repeat end-to-end upload, mobile, quota, billing, concurrency, outage and build tests before release.

Pangram, Turnitin, GPTZero, ZeroGPT, Copyleaks, Originality.ai, Winston AI, Sapling, QuillBot and Scribbr are unavailable for matched testing in this run. No content submitted. No commercial permissions assumed. Useful references include [RAID](https://aclanthology.org/2024.acl-long.674/), [Turnitin reporting](https://guides.turnitin.com/hc/en-us/articles/28457596598925-How-to-access-the-AI-Writing-Report), [GPTZero API](https://docs.gptzero.me/api-reference/) and [Originality API](https://help.originality.ai/en/article/api-1a1ea3s/).

External inference fees for the offline design are zero at 1k, 10k, 100k and 1M requests. Total compute cost requires measured CPU seconds per request times volume times CPU-second price plus storage and hosting. No provider-heavy estimate without approved pricing and routing.
