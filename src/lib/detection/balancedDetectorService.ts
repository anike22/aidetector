import { analyzeText, AnalysisError, type AnalyzeTextOptions } from './detectorApi';
import type { AdvancedTextAnalysisResult } from './types';

export type { AnalysisError };

export interface BalancedDetectorResult {
  // Scores (0–100)
  ai: number;
  human: number;
  mixed: number;
  // Verdict and classification
  verdict: string;
  risk: string;
  confidence: number;
  confidenceLevel: string;
  // Metadata
  language: string;
  engineVersion: string;
  modelVersion: string;
  calibrationVersion: string;
  languagePipelineVersion: string;
  requestId: string;
  analyzedAt: string;
  processingTimeMs?: number;
  // Full result available for downstream rendering (sentence breakdown, etc.)
  full: AdvancedTextAnalysisResult;
}

export interface BalancedDetectorError {
  message: string;
  code?: string;
  canRetry: boolean;
  isUpgradeRequired?: boolean;
  isAuthRequired?: boolean;
  upgradeDetails?: { remaining?: number | null; limit?: number | null };
}

export type BalancedDetectorOptions = AnalyzeTextOptions;

export async function runBalancedDetector(
  text: string,
  options: BalancedDetectorOptions = {}
): Promise<BalancedDetectorResult> {
  if (text.trim().split(/\s+/u).length < 50 || text.length > 100000) {
    throw new AnalysisError('Balanced needs at least 50 words and at most 100,000 characters.', 'VALIDATION_ERROR');
  }
  const full = await analyzeText(text, options, async (input, settings) => {
    const { analyzeBalancedV2 } = await import('./balancedV2');
    return analyzeBalancedV2(input, settings);
  });

  return {
    ai: full.overall.aiProbability,
    human: full.overall.humanProbability,
    mixed: full.overall.mixedProbability,
    verdict: full.overall.verdict,
    risk: full.overall.riskLevel,
    confidence: full.overall.confidence,
    confidenceLevel: full.overall.confidenceLevel,
    language: full.language.primary?.name || 'Unknown',
    engineVersion: full.metadata.detectorVersion,
    modelVersion: full.metadata.modelVersion,
    calibrationVersion: full.metadata.calibrationVersion,
    languagePipelineVersion: full.metadata.languagePipelineVersion,
    requestId: full.metadata.requestId,
    analyzedAt: full.metadata.analyzedAt,
    processingTimeMs: full.metadata.processingTimeMs,
    full,
  };
}
