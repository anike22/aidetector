import { analyzeAdvancedText } from '../../src/lib/detection/engine';
import { runAggressiveDetector } from '../../src/lib/detection/aggressiveDetectorService';
import { analyzeRefinedText, REFINED_ENGINE_VERSION } from '../../supabase/functions/_shared/refined-native/index.ts';
import originalV1 from '../../src/lib/detection/models/authorship_classifier_v1.json';
import originalV2 from '../../src/lib/detection/models/authorship_classifier_v2.json';
import snapshotV1 from '../../supabase/functions/_shared/refined-native/models/authorship_classifier_v1.ts';
import snapshotV2 from '../../supabase/functions/_shared/refined-native/models/authorship_classifier_v2.ts';
import assert from 'node:assert/strict';

assert.deepEqual(snapshotV1, originalV1);
assert.deepEqual(snapshotV2, originalV2);
const samples = [
  'I walked to the market this morning. My neighbour told me about her new garden. We spent ten minutes chatting before I bought some tomatoes.',
  'This comprehensive analysis explores the multifaceted landscape of modern technology. Furthermore, it is essential to consider the implications of these advancements. In conclusion, the integration of innovative strategies can enhance efficiency and productivity.',
  'Ayer fui al mercado con mi hermana. Compramos tomates y hablamos con un vecino. Cuando empezó a llover, regresamos a casa y preparamos la cena. No esperaba que llegara tan tarde.',
  'ذهبت إلى السوق صباح اليوم مع أخي. اشترينا بعض الخضروات وتحدثنا مع الجيران قبل أن نعود إلى المنزل. كان الجو لطيفا ولكن المطر بدأ بعد الظهر.',
];
for (const text of samples) {
  const [original, high, actual] = await Promise.all([analyzeAdvancedText(text), runAggressiveDetector(text), analyzeRefinedText(text)]);
  assert.equal(actual.engine, REFINED_ENGINE_VERSION);
  assert.deepEqual(actual.support, { status: 'not_checked', evidence: null });
  assert.deepEqual(actual.strict, high);
  assert.equal(Object.hasOwn(actual.strict, 'mixed'), false);
  for (const key of ['overall', 'sentences', 'paragraphs', 'highlights', 'linguisticProfile', 'statisticalProfile', 'explanation', 'limitations', 'humanization', 'modelFamilies', 'warnings'] as const) assert.deepEqual(actual.balanced[key], original[key], key);
  assert.equal(Object.hasOwn(actual.balanced, 'diagnostics'), false);
}
console.log('Frozen weight equality and four multilingual native dual-result parity checks passed.');
