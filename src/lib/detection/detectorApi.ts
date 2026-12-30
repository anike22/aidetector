import { textTooLong, TEXT_LIMIT_MESSAGE } from '../textDetectorLimits';
import { analyzeAdvancedText } from './engine';
import type { AdvancedTextAnalysisResult, ContentType } from './types';

export class AnalysisError extends Error {
  constructor(
    message: string,
    public readonly code: 'AUTH_REQUIRED' | 'UPGRADE_REQUIRED' | 'RATE_LIMITED' | 'API_ERROR' | 'VALIDATION_ERROR' | 'NETWORK_ERROR',
    public readonly details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'AnalysisError';
  }
}

export interface AnalyzeTextOptions {
  contentType?: ContentType;
  languageHint?: string;
  sentenceLevel?: boolean;
  paragraphLevel?: boolean;
  onGuestUsage?: (usage: { remaining: number; limit: number }) => void;
}

export interface GuestUsageInfo {
  remaining: number;
  limit: number;
}

export interface AnalyzeTextResponse {
  result: AdvancedTextAnalysisResult;
  guestUsage: GuestUsageInfo | null;
}

/** Local website text detection never reserves guest checks or account credits. */
export async function analyzeText(
  text: string,
  options: AnalyzeTextOptions = {},
  analyze: typeof analyzeAdvancedText = analyzeAdvancedText
): Promise<AdvancedTextAnalysisResult> {
  const startTime = performance.now();
  if (!text || typeof text !== 'string' || text.trim().length === 0) {
    throw new AnalysisError('Text is required for analysis.', 'VALIDATION_ERROR');
  }
  if (textTooLong(text)) throw new AnalysisError(TEXT_LIMIT_MESSAGE, 'VALIDATION_ERROR');
  try {
    const result = await analyze(text, {
      contentType: options.contentType || 'auto',
      languageHint: options.languageHint,
      sentenceLevel: options.sentenceLevel !== false,
      paragraphLevel: options.paragraphLevel !== false,
    });
    result.metadata.processingTimeMs = Math.round(performance.now() - startTime);
    return result;
  } catch (error) {
    if (error instanceof AnalysisError) throw error;
    throw new AnalysisError(error instanceof Error ? error.message : 'Unable to analyze text.', 'API_ERROR');
  }
}
