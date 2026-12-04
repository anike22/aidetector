// Extension-only adapter. Import the website's actual algorithms unchanged.
import { analyzeAdvancedText } from '../../src/lib/detection/engine';
import { analyzeAIRisk } from '../../src/lib/detection/medoAggressiveRisk';

export async function analyzeWebsiteText(text: string) {
  const balanced = await analyzeAdvancedText(text, {
    contentType: 'auto',
    sentenceLevel: true,
    paragraphLevel: true,
  });
  const strict = analyzeAIRisk(text);
  return { balanced, strict: { ai: strict.aiScore, human: strict.humanScore, risk: strict.riskLevel, recommendations: strict.recommendations } };
}
