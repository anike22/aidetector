// Native-first frozen candidate, cfe96e6. Separate runtime and immutable weights.
// Optional experimental external provider evidence is not enabled for customer text.
import { analyzeAdvancedText } from './engine.ts';
import { runAggressiveDetector } from './aggressiveDetectorService.ts';
export const REFINED_ENGINE_VERSION = 'native-first-frozen-lab-v2-nonblocking';
export async function analyzeRefinedText(text: string) {
  const [balanced, strict] = await Promise.all([analyzeAdvancedText(text), runAggressiveDetector(text)]);
  const score = (value: unknown) => typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 100;
  if (![balanced.overall.aiProbability, balanced.overall.humanProbability, balanced.overall.mixedProbability, balanced.overall.confidence, strict.ai, strict.human].every(score) || !balanced.explanation?.simple) throw new Error('Native analysis unavailable');
  // Internal diagnostics are not part of the customer contract.
  const { diagnostics: _diagnostics, ...report } = balanced;
  return { engine: REFINED_ENGINE_VERSION, balanced: report, strict, support: { status: 'not_checked', evidence: null } };
}
