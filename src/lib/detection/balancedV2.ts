import { textTooLong, TEXT_LIMIT_MESSAGE } from '../textDetectorLimits';
import type {AdvancedTextAnalysisResult, AnalysisOptions, SentenceVerdict, ParagraphVerdict, Verdict} from './types';
import {analyzeLanguage} from './languageLayer';
import {analyzeLinguistic, splitSentences} from './linguisticLayer';
import {analyzeStatistical} from './statisticalLayer';
import {classifyWithClassifier, CLASSIFIER_VERSION} from './classifier';
import {score} from '../../pages/detector/biePreviewModel';

const normalize=(s:string)=>s.trim().replace(/\s+/gu,' ');
function evidence(raw: number, uncertain = false) {
  if(!Number.isFinite(raw)||raw<0||raw>1) throw Error('Balanced analysis unavailable.');
  const aiProbability=Math.round(raw*100);
  const verdict:Verdict=uncertain?'inconclusive':raw>0.5?'likely-ai':raw===0.5?'inconclusive':'likely-human';
  return {aiProbability,humanProbability:100-aiProbability,mixedProbability:0,verdict,
    confidence:uncertain?0:Math.round(Math.abs(2*raw-1)*100)};
}

// The standard net includes absolute length features. Bound the input length
// and sample both ends. Every word occurs in at least one window.
function windowEvidence(words: string[]) {
  if (words.length <= 250) return score(words.join(' '));
  const width = 192;
  const steps = Math.ceil((words.length - width) / (width / 2));
  let total = 0;
  for (let i = 0; i <= steps; i++) {
    const start = Math.round(i * (words.length - width) / steps);
    total += score(words.slice(start, start + width).join(' '));
  }
  return total / (steps + 1);
}

async function documentEvidence(words: string[], code: string) {
  if (words.length <= 250 || code !== 'en') return evidence(score(words.join(' ')));
  const primary = windowEvidence(words);
  const check = await classifyWithClassifier(words.join(' '), code);
  if (!check.available) return evidence(primary, Math.abs(primary - 0.5) < 0.15);

  // Use the multi-class head, never the binary probability or the strict engine.
  const {ai, human} = check.classProbabilities;
  // Fade in section scoring instead of flipping at the first word over the limit.
  const mix = Math.min(1, (words.length - 250) / 64);
  const pooled = (primary + ai) / 2;
  const combined = mix === 1 ? pooled : (1 - mix)*score(words.join(' ')) + mix*pooled;
  if (mix < 1 && (combined > 0.5) !== (pooled > 0.5)) return evidence(combined, true);
  if (primary >= 0.55 && ai >= 0.55) return evidence(combined);
  if (human >= 0.5 && ai < 0.5 && combined < 0.495) return evidence(combined);
  return evidence(combined, true);
}

export async function analyzeBalancedV2(text:string, options:AnalysisOptions={}):Promise<AdvancedTextAnalysisResult>{
  if(textTooLong(text))throw Error(TEXT_LIMIT_MESSAGE);
  const clean=normalize(text);
  const words=clean.split(' ');
  const wordCount=words.length;
  if(wordCount<50)throw Error('Balanced needs at least 50 words.');
  const language=analyzeLanguage(text.trim(),options.languageHint);
  const code=language.primary?.code||'en';
  let doc=await documentEvidence(words, code);
  const linguistic=analyzeLinguistic(text.trim());
  const stats=analyzeStatistical(text.trim(),code);
  const spans:{text:string;start:number;end:number;words:number;block:number}[]=[];
  let cursor=0,block=0;
  for(const part of splitSentences(text)){
    const start=text.indexOf(part,cursor);
    if(start<0)continue;
    if(/\n\s*\n/.test(text.slice(cursor,start)))block++;
    cursor=start+part.length;
    spans.push({text:part,start,end:cursor,words:part.split(/\s+/).length,block});
  }
  // A strong window alone is not evidence against every sentence inside it.
  // Use a second, sentence-specific signal. Never classify a tiny fragment.
  const sentences:SentenceVerdict[]=[];
  let offset = 0;
  const localAIScores: number[] = [];
  const contextCache = new Map<number, number>();
  for (const span of spans) {
    const {text: part, start, end, words: size} = span;
    const left = offset;
    offset += size;
    let local = evidence(0.5, true);
    let explanation = 'Too little standalone evidence to assign this sentence.';
    if (size >= 8 && /[\p{L}]/u.test(part)) {
      const width = Math.min(words.length, 160);
      const from = Math.max(0, Math.min(words.length - width, left - Math.floor((width-size)/2)));
      let context = contextCache.get(from);
      if (context === undefined) {
        context = score(words.slice(from, from + width).join(' '));
        contextCache.set(from, context);
      }
      const direct = await classifyWithClassifier(normalize(part), code);
      if (direct.available) {
        const {ai, human} = direct.classProbabilities;
        localAIScores.push(ai);
        const strong = ai >= 0.6 && context >= 0.65;
        const humanSignal = human >= 0.6 && context <= 0.35;
        local = evidence((ai + context)/2, !strong && !humanSignal);
        explanation = strong ? 'The sentence and its surrounding passage both show AI-like patterns.'
          : humanSignal ? 'The sentence and its surrounding passage both show human-like patterns.'
          : 'The sentence and its context do not give enough consistent evidence for a label.';
      } else if (size >= 50) {
        const own = windowEvidence(normalize(part).split(' '));
        local = evidence(own, Math.abs(own - 0.5) < 0.3);
        explanation = 'Evidence from this sentence alone. Language support is limited.';
      }
    }
    sentences.push({text:part,start,end,...local,languageCode:code,explanation});
  }
  // Check whether the AI label depends on punctuation. Keep letters in
  // every alphabet, numbers, sentence endings and the original display text.
  let reviewed = false;
  if (code === 'en' && wordCount <= 250 && doc.verdict === 'likely-ai'
      && localAIScores.length >= 2 && localAIScores.every(ai => ai < 0.6)) {
    const plain = normalize(clean.replace(/[–—]/gu, ' ')
      .replace(/(?![.!?])\p{P}/gu, ''));
    const plainAI = plain !== clean ? score(plain) : 1;
    if (plainAI <= 0.4) {
      // Only the previous Balanced ensemble can corroborate this reversal.
      // Never consult High-Sensitivity or change the sentence highlights.
      const {analyzeAdvancedText} = await import('./engine');
      const prior = (await analyzeAdvancedText(text, options)).overall;
      if (prior.verdict === 'likely-human' && prior.humanProbability >= 70) {
        // Normalize the directional classes because the ensemble includes mixed.
        const priorAI = prior.aiProbability / (prior.aiProbability + prior.humanProbability);
        const combined = (score(clean) + plainAI + priorAI) / 3;
        doc = evidence(combined, combined >= 0.5);
        reviewed = true;
      }
    }
  }
  const paragraphs:ParagraphVerdict[]=[];
  for(let i=0;i<spans.length;){
    let j=i;
    while(j+1<spans.length&&spans[j+1].block===spans[i].block)j++;
    const blockWords = normalize(text.slice(spans[i].start,spans[j].end)).split(' ');
    const result = i === 0 && j === spans.length-1 ? doc
      : blockWords.length < 50 ? evidence(0.5,true) : await documentEvidence(blockWords,code);
    paragraphs.push({index:paragraphs.length,sentenceRange:[i,j],...result});
    i=j+1;
  }
  const highlights=sentences.filter(s=>s.verdict==='likely-ai').map(({start,end,text,verdict,confidence,explanation})=>({start,end,text,verdict,confidence,reason:explanation}));
  const flagged=highlights.length;
  const contentType=options.contentType||'auto';
  const scanDate=new Date().toISOString();
  const limits=['The score measures model evidence, not the fraction written by AI. Confidence indicates distance from the decision boundary, not verified accuracy.',
    'One isolated AI sentence can be missed even when the document verdict is confident.',
    'Highlights need sentence-level support. Unmarked text has no confirmed authorship. Mixed authorship, humanization and generator identity are not separately estimated.'];
  if(code!=='en')limits.push('This model has not been validated for this language.');
  return {
    overall:{...doc,adjustedAiRisk:doc.aiProbability,verdictLabel:doc.verdict==='likely-ai'?'Likely AI Generated':doc.verdict==='likely-human'?'Likely Human':'Inconclusive',
      riskLevel:doc.verdict==='likely-ai'?'High':doc.verdict==='likely-human'?'Low':'Medium',
      confidenceLevel:doc.confidence>=85?'Very High':doc.confidence>=65?'High':doc.confidence>=40?'Medium':'Low'},
    language:{primary:language.primary,secondary:language.secondary,segments:language.segments,regionalVariant:language.regionalVariant,codeSwitched:language.codeSwitched,translationLikelihood:language.translationLikelihood},
    contentType,textSufficiency:{sufficient:true,wordCount,minRecommended:50,status:'ok'},
    sentences,paragraphs,highlights,modelFamilies:[],
    humanization:{detected:false,confidence:0,signals:[],explanation:'Balanced V2 does not independently classify humanization.'},
    linguisticProfile:linguistic.profile,statisticalProfile:stats.profile,warnings:[...language.warnings,...stats.warnings],
    explanation:{simple:'Balanced AI evidence score: '+doc.aiProbability+'%. '+flagged+' of '+sentences.length+' sentences have strong local AI evidence.',
      technical:reviewed ? 'The verdict changed when punctuation was simplified. Balanced combined both scores with the earlier ensemble. Interpret this result cautiously.'
        : wordCount > 250 && code === 'en' ? 'Balanced pools overlapping sections and checks agreement with the internal classifier where available.' : 'Standard uses the unrounded document score above 0.5. Highlights are assessed separately.',
      factors:sentences.length?[{label:flagged+' of '+sentences.length+' sentence contexts flagged',impact:'moderate',direction:flagged===sentences.length?'ai':'mixed'}]:[]},
    limitations:limits,scanDate,metadata:{detectorVersion:'BIE-V2',modelVersion:'BIE-V2.2-preview',classifierVersion:CLASSIFIER_VERSION,languagePipelineVersion:'lang-v3',calibrationVersion:'uncalibrated',requestId:crypto.randomUUID(),contentType,inputLength:text.length,wordCount,languageCode:code,analyzedAt:scanDate}
  };
}
