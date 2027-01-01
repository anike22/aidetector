import {analyzeLinguistic} from './linguisticLayer';
import {analyzeStatistical} from './statisticalLayer';
import {styleFeatures} from './shortEnglish';
import {intercept, styles, grams} from './shortCheckWeights';

// Inputs are normalized English excerpts, without markup or speaker labels.
export function shortCheckLogit(text: string) {
  const clean = text.replace(/[“”]/g,'"').replace(/[‘’]/g,"'");
  const values = {...analyzeLinguistic(clean).profile,...analyzeStatistical(clean,"en").profile,...styleFeatures(clean)};
  let result = intercept;
  for (const key of Object.keys(styles) as (keyof typeof styles)[]) {
    const [mean, scale, weight] = styles[key];
    result += (values[key] - mean) / scale * weight;
  }
  const chars = Array.from(clean.toLowerCase());
  const counts = new Map<string, number>();
  for (let i = 2; i < chars.length; i++) {
    const key = chars[i-2]+chars[i-1]+chars[i];
    if (grams[key]) counts.set(key,(counts.get(key) ?? 0)+1);
  }
  let dot = 0, norm = 0;
  for (const [key,count] of counts) {
    const [idf,weight] = grams[key];
    const tf = (1 + Math.log(count)) * idf;
    dot += tf * weight;
    norm += tf * tf;
  }
  return result + (norm ? dot / Math.sqrt(norm) : 0);
}
