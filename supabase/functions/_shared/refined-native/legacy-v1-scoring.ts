// ─── Lightweight statistical detection ───────────────────────────────────────
function computePerplexityProxy(text: string): number {
  const words = text.trim().split(/\s+/);
  if (words.length < 10) return 50;
  const uniqueWords = new Set(words.map(w => w.toLowerCase()));
  const diversity = uniqueWords.size / words.length;
  // Low diversity → more AI-like (low perplexity)
  return Math.round(diversity * 100);
}

function computeBurstiness(text: string): number {
  const sentences = text.split(/[.!?]+/).map(s => s.trim()).filter(s => s.length > 0);
  if (sentences.length < 3) return 50;
  const lengths = sentences.map(s => s.split(/\s+/).length);
  const mean = lengths.reduce((a, b) => a + b, 0) / lengths.length;
  const variance = lengths.reduce((sum, l) => sum + Math.pow(l - mean, 2), 0) / lengths.length;
  const cv = Math.sqrt(variance) / mean; // Coefficient of variation
  // High CV → human-like burstiness; Low CV → AI-like uniformity
  return Math.min(100, Math.round(cv * 100));
}

function detectAIPatterns(text: string): number {
  const aiPhrases = [
    'it is important to note', 'furthermore', 'in conclusion', 'it is worth mentioning',
    'it should be noted', 'in summary', 'to summarize', 'on the other hand',
    'in terms of', 'with respect to', 'it can be argued', 'as mentioned',
    'in light of', 'it is evident', 'plays a crucial role', 'plays an important role',
    'in today\'s world', 'in recent years', 'it goes without saying',
    'needless to say', 'as a result', 'this is because', 'due to the fact',
    'a wide range of', 'a variety of', 'in order to', 'it is clear that',
    'delve into', 'utilize', 'leverage', 'paradigm', 'multifaceted',
    'robust', 'in the realm of', 'transformative', 'innovative solutions',
    'cutting-edge', 'best practices', 'key insights', 'actionable insights',
    'holistic approach', 'seamless', 'synergy', 'foster',
  ];
  const lowerText = text.toLowerCase();
  const matches = aiPhrases.filter(phrase => lowerText.includes(phrase));
  return Math.min(100, Math.round((matches.length / aiPhrases.length) * 300));
}

function analyzeSentences(text: string): Array<{ text: string; aiProbability: number }> {
  const sentences = text.split(/(?<=[.!?])\s+/).filter(s => s.trim().length > 10);
  return sentences.map(sentence => {
    const lower = sentence.toLowerCase();
    let score = 40; // baseline
    // Formal/AI markers
    if (/\b(furthermore|moreover|additionally|consequently|therefore|thus)\b/.test(lower)) score += 20;
    if (/\b(it is|this is|there are|there is)\b/.test(lower)) score += 10;
    if (/\b(utilize|leverage|implement|facilitate|optimize)\b/.test(lower)) score += 15;
    if (sentence.split(/\s+/).length > 20) score += 10; // long = more AI-like
    // Human markers
    if (/[!?]$/.test(sentence.trim())) score -= 20;
    if (/\b(i|you|we|my|our)\b/i.test(lower)) score -= 15;
    if (/--|\.\.\./.test(sentence)) score -= 10; // em-dash, ellipsis = human
    return { text: sentence.trim(), aiProbability: Math.max(0, Math.min(100, score)) };
  });
}

function detectModel(text: string, aiProbability: number): { model: string; confidence: number } {
  const lower = text.toLowerCase();
  if (/\b(delve|multifaceted|nuanced|comprehensive|robust|synergy|foster)\b/.test(lower)) {
    return { model: 'GPT-4 / GPT-5.5', confidence: Math.min(95, aiProbability + 5) };
  }
  if (/\b(furthermore|moreover|in conclusion|in summary)\b/.test(lower) && aiProbability > 60) {
    return { model: 'ChatGPT', confidence: Math.min(92, aiProbability + 3) };
  }
  if (/\b(i understand|i can help|that said|having said that)\b/.test(lower)) {
    return { model: 'Claude', confidence: Math.min(90, aiProbability) };
  }
  return { model: 'Unknown AI Model', confidence: aiProbability };
}

function runDetection(text: string): {
  aiProbability: number;
  humanProbability: number;
  confidenceScore: number;
  riskLevel: string;
  wordCount: number;
  sentenceCount: number;
  sentences: Array<{ text: string; aiProbability: number }>;
  fingerprint: { primaryModel: string; primaryConfidence: number };
  metrics: { perplexity: number; burstiness: number; aiPatternScore: number };
} {
  const words = text.trim().split(/\s+/);
  const wordCount = words.length;
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const sentenceCount = sentences.length;

  const perplexityProxy = computePerplexityProxy(text);
  const burstiness = computeBurstiness(text);
  const aiPatternScore = detectAIPatterns(text);

  // Composite AI probability
  // Low perplexity (low diversity) → high AI
  // Low burstiness → high AI
  // High AI pattern score → high AI
  const perplexityContrib = Math.max(0, 70 - perplexityProxy) * 0.8;  // 0–56
  const burstinessContrib = Math.max(0, 60 - burstiness) * 0.5;        // 0–30
  const patternContrib = aiPatternScore * 0.3;                           // 0–30
  const rawScore = perplexityContrib + burstinessContrib + patternContrib;
  const aiProbability = Math.max(0, Math.min(99, Math.round(rawScore)));
  const humanProbability = 100 - aiProbability;

  // Confidence based on word count
  const confidenceScore = wordCount < 50 ? 55 : wordCount < 100 ? 70 : wordCount < 200 ? 82 : 92;

  const riskLevel = aiProbability >= 70 ? 'High' : aiProbability >= 45 ? 'Medium' : 'Low';

  const sentenceAnalysis = analyzeSentences(text);
  const fingerprint = detectModel(text, aiProbability);

  return {
    aiProbability,
    humanProbability,
    confidenceScore,
    riskLevel,
    wordCount,
    sentenceCount,
    sentences: sentenceAnalysis,
    fingerprint: { primaryModel: fingerprint.model, primaryConfidence: fingerprint.confidence },
    metrics: { perplexity: perplexityProxy, burstiness, aiPatternScore },
  };
}


export { runDetection };
