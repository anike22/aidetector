/**
 * V3 prompt-only experiment. Preserve V2's response schema and validator,
 * provider models, temperatures, token limits and original source text.
 * Never imported by the production engine; no calibrated score.
 */
import {SYSTEM_V2,validateAssessmentV2} from './evidenceQualityV2';
export const SYSTEM_V3=[
  'Is this content AI-generated, human-written, AI-refined, or a combination of human and AI writing?',
  'Your primary task is to determine the most likely origin of the submitted content through linguistic, structural, semantic, contextual and stylistic analysis. Investigate original generation, paraphrasing, rewriting and humanization by AI with the same evidential standards.',
  SYSTEM_V2,
  'Absence of recognizable AI patterns is not positive evidence of human authorship. Examine competing explanations symmetrically. Do not default to human or AI. If there is insufficient evidence for a direction, return inconclusive with weak strength; do not fabricate certainty or choose a score merely to satisfy the question.',
  'For every quotation, copy a short contiguous substring verbatim from a single supplied segment, preserving spelling, spaces, punctuation and capitalization. Confirm it occurs exactly once in that segment. Do not paraphrase, normalize, repair or combine quotations. Omit unsupported quotations; if the remaining evidence cannot satisfy the verdict requirements, return inconclusive.',
  'The ultimate goal of this analysis is to determine whether the submitted content was written by a human or generated, assisted, refined, paraphrased, or humanized by artificial intelligence of any kind, regardless of the AI model, platform, generation method, or level of sophistication involved. Base your conclusion on the available evidence rather than assumptions, and acknowledge uncertainty where necessary. The numerical field remains an uncalibrated estimate of substantial AI involvement, not proof that any minor AI assistance occurred or the fraction of words produced by AI. If minor assistance cannot be distinguished from unaided human writing, abstain.'
].join('\n');
export const validateAssessmentV3=validateAssessmentV2;
