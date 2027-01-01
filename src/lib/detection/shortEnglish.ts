import {analyzeLinguistic} from './linguisticLayer';
import {analyzeStatistical} from './statisticalLayer';

// English, 50–250 whitespace-delimited words. Standardized logistic model.
// Each row stores the training mean, scale, and coefficient. No text is embedded.
const parameters = {
  avgSentenceLength: [17.972001142074, 7.509883496932, 0.058307587486],
  sentenceLengthVariance: [76.869046204591, 129.76236204111, -0.093100708921],
  lexicalDiversity: [0.706254063483, 0.084171081813, -0.08993286688],
  repetitionScore: [0.143887730765, 0.039027540259, -0.036253114524],
  transitionPredictability: [0.008559907505, 0.031694606473, -0.040815803295],
  syntacticRegularity: [0.304305459167, 0.156936696412, -0.035170099653],
  punctuationConsistency: [0.511302512381, 0.208998743737, -0.281846143237],
  formulaicEndScore: [0.008942501617, 0.094141028686, 0.102981187751],
  balancedPhrasingScore: [0.037131572316, 0.144986756138, 0.061759353923],
  vocabularyDistributionScore: [0.335736610735, 0.169800143912, 0.190414827606],
  phraseReuseScore: [0.02666622493, 0.084810860493, 0.563952068757],
  stylisticVariationScore: [0.596331518995, 0.249921396366, -0.010360482099],
  humanEditingScore: [0.150845256669, 0.122918275841, -0.078125755413],
  aiBoilerplateScore: [0.015951926603, 0.109108466914, -0.032290867117],
  entropy: [0.864020196766, 0.023878404802, -0.308429255544],
  burstiness: [0.534958676651, 0.230141827447, -0.024026011329],
  tokenPredictability: [0.046543221701, 0.067851237255, 0.575433405403],
  ngramUniqueness: [0.9795463907, 0.046562727904, -0.567806421981],
  repetitionDensity: [0.438067211479, 0.112404234701, 0.018770392488],
  sentenceVariance: [0.502700167129, 0.317005034163, -0.134136663514],
  coherenceScore: [0.113069712159, 0.055723288666, 0.142071813874],
  editingSignalScore: [0.14992860206, 0.118156913171, -0.109590134019],
  hapax: [0.568673799357, 0.111686824643, 0.281732286909],
  concentrated: [0.012658185054, 0.004976158096, 0.197669553675],
  variedEnd: [0.632243012729, 0.096260976526, 0.250987577025],
  wordSpread: [6.104825201957, 1.773523686344, 0.316076954771],
  longest: [11.963735301952, 1.797815686794, -0.17286681431],
  natural: [0.011254701658, 0.013396984139, -0.1607450618],
  pointers: [0.019155770663, 0.016024201778, 0.169148547929],
  links: [0.023636451435, 0.017047959394, 0.117763344103],
  possessive: [0.024752579285, 0.021148567192, 0.509474950667],
  finite: [0.014735656984, 0.017186059899, -0.386696555839],
  coordination: [0.007347181241, 0.010120459818, -0.014326286537],
  regular: [0.582668487304, 0.250745729624, 0.243370747634],
  shortRun: [0.209975156025, 0.211458065967, 0.09014751633],
  longRun: [0.060949864142, 0.124472756785, -0.377913885793],
  longestSentence: [27.903801514516, 10.089635113255, -0.586760635786],
  minSentence: [7.751845580121, 5.138428601683, 0.395114801762],
  uniqueLong: [0.893557519321, 0.081146196489, 0.388227370056],
  wordLength: [4.691664673485, 0.518115033043, 0.643567130514],
  short: [0.400690006611, 0.063276145188, 0.074277958712],
  longer: [0.148670890927, 0.071087162585, 0.403479103172],
  veryLong: [0.026152802996, 0.024345264273, 0.441447746722],
  caps: [0.128968377733, 0.065860478583, -0.954017421554],
  capsRepeat: [0.031530810007, 0.027401888671, 0.215792005138],
  digits: [0.011633247523, 0.025059791121, -0.398117539853],
  quotes: [0.016015898543, 0.027006126139, -0.810149240042],
  commas: [0.056703240812, 0.030483186009, 0.578091833884],
  contractions: [0.013920823565, 0.017047402639, 0.263148011634],
  questions: [0.003568624058, 0.011040726034, 0.149065342211],
  brackets: [0.002062873505, 0.007955896533, -0.079688389855],
  pauses: [0.003263117264, 0.008149237351, -0.667057458254],
  hyphens: [0.008644968201, 0.014714162002, -0.104400263571],
  near: [0.051589452323, 0.029823886395, -0.236317355715],
  far: [0.090402068645, 0.060516045161, 0.478688489527],
  brief: [0.013748293607, 0.02151399383, -0.08391503205],
  adjacent: [0.035776947106, 0.020382919095, -0.102995518452],
  articles: [0.100220394421, 0.035519627988, 0.884426248197],
  personal: [0.032450324667, 0.042999162635, 0.381415951485],
  third: [0.0393825852, 0.030634636506, -0.006958027399],
  modals: [0.010176630435, 0.012268580575, -0.086538880545],
  copula: [0.030612505234, 0.018752854201, -0.179985607702],
  preps: [0.120107602981, 0.031231080574, -0.08471076874],
  gerund: [0.036252912247, 0.021063325254, 0.311070930588],
  past: [0.043335522419, 0.023625926683, -0.010432151949],
  adverbs: [0.013304798617, 0.013070680772, -0.139337730165],
  abstract: [0.032196745281, 0.026322613997, 0.512825407047],
  adjectives: [0.035496584876, 0.025614750465, 0.050121315666],
  negatives: [0.006502466888, 0.009648197795, -0.022963176366]
} as const;

export function styleFeatures(text: string) {
  const words = text.match(/\p{L}+(?:['’]\p{L}+)*/gu) ?? [];
  const lower = words.map(w=>w.toLowerCase());
  const n = Math.max(words.length,1);
  const ratio = (re: RegExp)=>lower.filter(w=>re.test(w)).length/n;
  const long = lower.filter(w=>w.length>=5);
  const titles = words.filter(w=>/^\p{Lu}/u.test(w));
  const gaps = lower.map((w,i)=>i-lower.lastIndexOf(w,i-1)).filter((g,i)=>i>0 && g>0 && g<=i);
  const sentenceSizes = text.split(/[.?!]+/).map(t=>t.trim().split(/\s+/).length).filter(n=>n>1);
  const counts = (re: RegExp)=>(text.match(re)||[]).length/n;
  const frequency = new Map<string, number>();
  for (const w of lower) frequency.set(w,(frequency.get(w)??0)+1);
  const ends = words.map(w=>w.toLowerCase().slice(-3));
  const count = Math.max(1,sentenceSizes.length);
  const lens = lower.map(w=>w.length);
  const avg = lens.reduce((s,x)=>s+x,0)/n;
  return {
    hapax:[...frequency.values()].filter(x=>x===1).length/n,
    concentrated:[...frequency.values()].reduce((sum,x)=>sum+x*(x-1),0)/(n*n),
    variedEnd:new Set(ends).size/n,
    wordSpread:lens.reduce((s,v)=>s+(v-avg)**2,0)/n,
    longest:Math.max(0,...lens),
    natural:ratio(/^(well|yeah|oh|just|really|got|right|even|actually|still|too|only|though|back|then|now)$/),
    pointers:ratio(/^(this|that|these|those|here|there)$/),
    links:ratio(/^(when|why|what|how|where|while|who|which|unless|until|as|before|after|since|because|if|although|whether)$/),
    possessive:ratio(/^(my|his|her|our|your|their|its)$/),
    finite:ratio(/^(said|says|say|sayings|think|know|see|want|tell|told|go|come|look|take|do|make|did|went|get)$/),
    coordination:counts(/,\s+(?:and|or|but)\b/gi),
    regular:sentenceSizes.filter(v=>v>=12 && v<=25).length/count,
    shortRun:sentenceSizes.filter(v=>v<10).length/count,
    longRun:sentenceSizes.filter(v=>v>30).length/count,
    longestSentence:Math.max(0,...sentenceSizes),
    minSentence:Math.min(n,...sentenceSizes),
    uniqueLong:new Set(long).size/Math.max(1,long.length),
    wordLength:lower.join('').length/n,
    short:ratio(/^.{1,3}$/), longer:ratio(/^.{8,}$/), veryLong:ratio(/^.{11,}$/),
    caps:titles.length/n, capsRepeat:(titles.length-new Set(titles).size)/n,
    digits:counts(/\d+/g), quotes:counts(/["“”]/g), commas:counts(/,/g),
    contractions:ratio(/['’]/), questions:counts(/[?!]/g), brackets:counts(/[()]/g),
    pauses:counts(/[:;—–]/g), hyphens:counts(/-/g),
    near:gaps.filter(g=>g<=6).length/n, far:gaps.filter(g=>g>=30).length/n,
    brief:sentenceSizes.filter(v=>v<=7).length/n,
    adjacent:ratio(/^(and|or|but|yet|nor|so)$/), articles:ratio(/^(the|an|a)$/),
    personal:ratio(/^(i|we|my|me|us|our|you|your)$/), third:ratio(/^(he|she|they|his|her|their|them|it|its)$/),
    modals:ratio(/^(would|can|could|must|will|might|should|shall|may)$/),
    copula:ratio(/^(is|was|be|been|are|were|being|am)$/),
    preps:ratio(/^(of|for|with|from|in|at|by|on|to|as|into|through)$/),
    gerund:ratio(/ing$/), past:ratio(/ed$/), adverbs:ratio(/ly$/),
    abstract:ratio(/(tion|sion|ness|ity|ment|ship|ance|ence|ism|dom)s?$/),
    adjectives:ratio(/(ive|ous|al|able|ful|ary|ical|ent|ant|less)$/),
    negatives:ratio(/^(no|not|never|nothing|none|neither|nobody)$/)
  };
}

export function styleLogit(clean: string): number {
  const values = {
    ...analyzeLinguistic(clean).profile,
    ...analyzeStatistical(clean, 'en').profile,
    ...styleFeatures(clean),
  };
  let logit = -0.22629906153684917;
  for (const key of Object.keys(parameters) as (keyof typeof parameters)[]) {
    const [mean, scale, coefficient] = parameters[key];
    logit += coefficient * (values[key] - mean) / scale;
  }
  return logit;
}
