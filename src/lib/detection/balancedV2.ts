import {relative,intercept} from './relativeWeights';
import {intercept as schoolBias,relative as schoolWeights} from './schoolWeights';
import {formScore,lexicalSupport} from './lexicalSupport';
import {trees,treeBias} from './rankWeights';
import {studentLogit} from './student';

function rankMargin(row:number[]) {
  let sum=treeBias;
  for(const tree of trees){
    let node=tree[0];
    while(node[0]>=0) node=tree[row[node[0]]<=node[1]?node[2]:node[3]];
    sum+=node[4];
  }
  return sum;
}
import {shortCheckLogit} from './shortCheck';
import {pairedSignals} from './paired';
import {briefLogit} from './briefEvidence';
import {openLogit} from './openEvidence';
import {contextFeatures} from './contrast';
import {bias as previousBias,weights as previousWeights} from './previousWeights';
import {bias,weights} from './contextWeights';
import {passageLogit} from './astraEvidence';
import { textTooLong, TEXT_LIMIT_MESSAGE } from '../textDetectorLimits';
import type {AdvancedTextAnalysisResult, AnalysisOptions, SentenceVerdict, ParagraphVerdict, Verdict} from './types';
import {analyzeLanguage} from './languageLayer';
import {analyzeLinguistic, splitSentences} from './linguisticLayer';
import {analyzeStatistical} from './statisticalLayer';
import {classifyWithClassifier, CLASSIFIER_VERSION} from './classifier';
import {styleLogit} from './shortEnglish';
import {contextualLogit} from './lexical';
import {score} from '../../pages/detector/biePreviewModel';

// A weak short-text result can be revised only when two further checks
// agree. Limit the contribution of this route when the signals disagree.
function blend(text: string) {
  const raw = 1 / (1 + Math.exp(-contextualLogit(text)));
  const briefWeight = Math.min(1, Math.max(0, (110 - text.split(' ').length) / 20));
  if (!briefWeight) return raw;
  const simple = normalize(text.replace(/[–—]/gu, ' ').replace(/(?![.!?])\p{P}/gu, ''));
  const primary = score(text);
  const stable = Math.min(primary, simple === text ? primary : score(simple));
  let adjusted = raw;
  if (stable > 0.85 && raw <= 0.6) {
    const style = 1 / (1 + Math.exp(-styleLogit(text)));
    if (style > 0.6) adjusted = Math.min(0.7, style);
  } else if (stable < 0.5 && raw > 0.6) {
    adjusted = 0.5;
  }
  return raw + briefWeight * (adjusted - raw);
}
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


// Normalize overlap per word. Cap extreme logits so one passage cannot
// dominate a long document. Preserve the short model through word 200.
function passages(words: string[], code: string) {
  if (code !== 'en' || words.length <= 200) return undefined;
  const width = 192;
  const steps = Math.ceil((words.length-width)/96);
  const totals = new Float64Array(words.length);
  const counts = new Uint8Array(words.length);
  for (let i=0; i<=steps; i++) {
    const start = Math.round((words.length-width)*i/steps);
    const logit = passageLogit(words.slice(start,start+width).join(' '));
    for (let j=start; j<start+width; j++) {
      totals[j] += Math.max(-5, Math.min(5,logit));
      counts[j]++;
    }
  }
  const prefix = new Float64Array(words.length+1);
  for (let i=0;i<words.length;i++) prefix[i+1]=prefix[i]+totals[i]/counts[i];
  const region = (start:number,end:number) => {
    const b=Math.min(words.length,end);
    if (b<=start) return 0.5;
    return 1/(1+Math.exp(1.35-(prefix[b]-prefix[start])/(b-start)));
  };
  const t=Math.min(1,(words.length-200)/64);
  return {region, weight:t*t*(3-2*t)};
}

export async function analyzeBalancedV2(text:string, options:AnalysisOptions={}):Promise<AdvancedTextAnalysisResult>{
  if(textTooLong(text))throw Error(TEXT_LIMIT_MESSAGE);
  // Only a single explicitly labelled prompt/response pair can be separated.
  // Never count the quoted question toward the minimum answer length.
  const prompt=/^\s*(?:question|prompt):\s+[^]*?\s+(?:answer|response):\s+/iu.exec(text);
  if (prompt && !/\s(?:question|prompt|answer|response):\s/iu.test(text.slice(prompt[0].length))) {
    const offset=prompt[0].length;
    const answer=text.slice(offset);
    if (normalize(answer).split(' ').length<50) {
      throw Error('Balanced needs at least 50 words in the answer, excluding the labelled question.');
    }
    const result=await analyzeBalancedV2(answer,options);
    for (const span of [...result.sentences,...result.highlights]) {
      span.start+=offset;
      span.end+=offset;
    }
    result.metadata.inputLength=text.length;
    result.limitations.unshift('Only the labelled answer was analyzed. The question was excluded.');
    return result;
  }
  const clean=normalize(text);
  const words=clean.split(' ');
  const wordCount=words.length;
  if(wordCount<50)throw Error('Balanced needs at least 50 words.');
  const language=analyzeLanguage(text.trim(),options.languageHint);
  const code=language.primary?.code||'en';
  const shortEnglish = code === 'en' && wordCount <= 200;
  const shortScore = shortEnglish ? blend(clean) : undefined;
  const pool = passages(words,code);
  let raw = shortScore ?? (pool ? pool.region(0,wordCount) : score(clean));
  if (pool && pool.weight < 1) {
    const prefix = words.slice(0,200).join(' ');
    let anchor = blend(prefix);
    if (anchor > 0.6 && anchor < 0.7) {
      // Apply the punctuation review to the anchor as well.
      anchor = (await analyzeBalancedV2(prefix,options)).overall.aiProbability / 100;
    }
    raw = anchor + pool.weight*(raw-anchor);
  }
  let doc = evidence(raw,code==='en' && raw>=0.4 && raw<=0.6);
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
      if (pool) context += pool.weight * (pool.region(left,offset)-context);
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
  if (shortScore !== undefined && shortScore < 0.7 && doc.verdict === 'likely-ai'
      && localAIScores.length >= 2 && localAIScores.every(ai => ai < 0.6)) {
    const plain = normalize(clean.replace(/[–—]/gu, ' ')
      .replace(/(?![.!?])\p{P}/gu, ''));
    const plainAI = plain !== clean ? score(plain) : 1;
    if (plainAI <= 0.4 && score(clean) > 0.5) {
      // Only the previous Balanced ensemble can corroborate this reversal.
      // Never consult High-Sensitivity or change the sentence highlights.
      const {analyzeAdvancedText} = await import('./engine');
      const prior = (await analyzeAdvancedText(text, options)).overall;
      if (prior.verdict === 'likely-human' && prior.humanProbability >= 70) {
        // Normalize the directional classes because the ensemble includes mixed.
        const priorAI = prior.aiProbability / (prior.aiProbability + prior.humanProbability);
        const combined = (shortScore + plainAI + priorAI) / 3;
        doc = evidence(combined, combined >= 0.4);
        reviewed = true;
      }
    }
  }

  // Reconcile two independent short-passage fits only in their training range.
  // Preserve punctuation reversals and fade back to the full model by 120 words.
  if (shortEnglish && !reviewed && wordCount<120 && shortScore!==undefined) {
    const t=Math.min(1,(120-wordCount)/40);
    const weight=t*t*(3-2*t);
    const brief=briefLogit(clean);
    const opening=openLogit(clean);
    let target=shortScore;
    if (brief>1.4) {
      target=Math.max(target,Math.min(0.95,1/(1+Math.exp(0.9-brief))));
    } else if (shortScore>=0.4 && shortScore<=0.6 && opening>3 && brief>-5
        && contextualLogit(clean)>3 && styleLogit(clean)>2) {
      // A disagreement can move to weak positive only with corroboration.
      target=0.65;
    } else if (shortScore>0.6 && shortScore<0.85 &&
        (opening<=1 || (brief < -6 && shortScore<=0.7))) {
      target=0.5;
    }
    // Require complementary lexical support before moving a short verdict.
    // The mixed-genre check can also abstain on conflicting positive calls.
    const [chars,wordsSignal,essay,essayEvidence,genre]=pairedSignals(clean);
    const check=shortCheckLogit(clean);
    const paired=Math.min(chars,wordsSignal);
    const corroborated=(paired>1 && (check>0 || opening>1)) ||
        (essay>1.5 && paired>0 && opening>0) || (essay>2.2 && opening>0.5) ||
        (brief>0.8 && check>2);
    if (target<=0.6 && corroborated) {
      const stripped=normalize(clean.replace(/[–—]/gu,' ').replace(/(?![.!?])\p{P}/gu,''));
      if (score(stripped)>=0.5 && score(clean)>=0.5) target=0.65;
    } else if (target>0.6 && target<0.85 && brief<1.4 && check< -1.5 && paired<0) {
      target=0.5;
    }
    // A weak essay-domain match only permits abstention. A promotion
    // requires agreement from both essay fits and the original scorer.
    if (target>0.6 && genre> -2 && essayEvidence<0 && brief<2.5) {
      target=0.5;
    } else if (target<=0.6 && genre>0 && essayEvidence>1.5 && essay>1.5 && score(clean)>=0.5) {
      target=0.65;
    }
    // Require support from essay vocabulary and character/style evidence.
    if (genre > -1.5 || (genre > -2.5 && paired>0.5 && essay>0.5)) {
      const student=studentLogit(clean);
      if (student < 0.5 && essayEvidence<0.5 && target>0.6 && brief<2.5) target=0.5;
      else if (genre> -1.5 && student>1 && essayEvidence>0 && essay>0 && target<=0.6) target=0.65;
    }
    // Only reconcile in the short essay domain. Conflicting evidence can
    // abstain but cannot reverse an AI verdict directly to likely human.
    if (genre > -1.5) {
      const academic=lexicalSupport(clean,'academic');
      if (academic < -0.5 && brief<2.5 && target>0.6) target=0.5;
      else if ((academic>0.5 && essay>0.25 || academic> -0.5 && essay>1.5 && essayEvidence>0.5) && target<=0.6) target=0.65;
    }
    // Seek agreement between morphology and essay evidence. Do not
    // override a positive score that was reduced after a conflict.
    if (genre > -1.5 && shortScore<=0.6 && target<=0.6 && essay>0.25 &&
        studentLogit(clean)> -0.5 && formScore(clean)>0.6) target=0.65;
    raw=shortScore+weight*(target-shortScore);
    doc=evidence(raw,raw>=0.4&&raw<=0.6);
  }
  // A lone outlier must be both extreme and clearly separated from other
  // sentences. Weaker candidates keep the original local assessment.
  if (code==='en' && wordCount>=90 && doc.verdict==='likely-human') {
    const features=contextFeatures(spans.map(span=>normalize(span.text)));
    // Longer texts have a larger reference vocabulary. Gradually restore
    // the previous context model above the training window length.
    const priorWeight=0.75*Math.min(1,Math.max(0,(wordCount-700)/600));
    const logit=(row:number[])=>{
      const latest=row.reduce((v,x,k)=>v+x*weights[k],bias);
      const prior=previousWeights.reduce((v,w,k)=>v+row[k]*w,previousBias);
      const combined=0.4*latest+0.6*rankMargin(row);
      return combined+priorWeight*(prior-combined);
    };
    // Bound the contribution of the sentence classifier. Keep the
    // document result independent and require separation from the runner-up.
    // The contrast fit uses long excerpts. Keep the earlier ranker on
    // short papers and phase in lexical evidence over 200 words.
    const scale=Math.min(1,Math.max(0,(wordCount-400)/200));
    const candidates=features.flatMap((row,index)=>{
      if (!row) return [];
      const text=normalize(spans[index].text);
      const lexical=lexicalSupport(text,'sentence');
      const academic=lexicalSupport(text,'academic');
      const support=scale*0.8*Math.max(-3,Math.min(3,lexical));
      const vector=row.concat(lexical,academic);
      // Never infer insertions from total document length.
      vector[23]=0;
      return [{index,value:logit(row)+support,local:row[0]+support,vector}];
    });
    if (candidates.length>=4) {
      const mean=candidates[0].vector.map((_,k)=>candidates.reduce((a,c)=>a+c.vector[k],0)/candidates.length);
      const ranked=candidates.map(c=>{
        const width=c.vector.length;
        const margin=c.vector.reduce((s,x,k)=>s+x*relative[k]+(x-mean[k])*relative[k+width],intercept);
        const studentMargin=c.vector.reduce((s,x,k)=>s+x*schoolWeights[k]+(x-mean[k])*schoolWeights[k+width],schoolBias);
        return {...c,margin,studentMargin};
      }).sort((a,b)=>b.margin-a.margin);
      const best=ranked[0];
      const prior=candidates.sort((a,b)=>b.value-a.value);
      const threshold=2.7+1.4*scale;
      const strongPrior=pool && pool.weight===1 && candidates.length>=8 &&
        prior[0].value>=threshold && prior[0].value-prior[1].value>=1 && prior[0].local>=0.5;
      const distinct=scale===1 && candidates.length>=8 && best.margin>=1.2 && best.margin-ranked[1].margin>=0.8;
      const school=ranked.slice().sort((a,b)=>b.studentMargin-a.studentMargin);
      const lead=school[0];
      const short=wordCount<500 && lead.studentMargin>=0 && lead.studentMargin+lead.vector[38]>=0.75 &&
        lead.studentMargin-school[1].studentMargin>=2.5 && lead.vector[38]>0;
      const selected=strongPrior ? prior[0] : distinct ? best : short ? lead : null;
      if (selected) {
        const strength=strongPrior ? selected.value-threshold : distinct ? best.margin-1.2 : lead.studentMargin;
        Object.assign(sentences[selected.index],evidence(Math.min(0.78,0.61+0.04*strength)),{
          explanation:'Sentence patterns and vocabulary differ sharply from surrounding prose. Check the source before drawing conclusions.'});
      }
    }
  }
  const paragraphs:ParagraphVerdict[]=[];
  let wordOffset=0;
  for(let i=0;i<spans.length;){
    let j=i;
    while(j+1<spans.length&&spans[j+1].block===spans[i].block)j++;
    const blockWords = normalize(text.slice(spans[i].start,spans[j].end)).split(' ');
    let paragraph;
    const begin = wordOffset;
    wordOffset += blockWords.length;
    if (i === 0 && j === spans.length - 1) {
      paragraph = doc;
    } else if (pool && blockWords.length >= 24) {
      // Only corroborated sentence labels vote. Require coverage for short blocks.
      let mass=0, votes=0;
      for(let k=i;k<=j;k++) {
        if(sentences[k].verdict==='inconclusive') continue;
        votes+=sentences[k].aiProbability*spans[k].words/100;
        mass+=spans[k].words;
      }
      let local=0.5;
      if (blockWords.length>=50) {
        const blockPool=passages(blockWords,code);
        const weight=blockPool?.weight ?? 0;
        const anchor=weight<1 ? blend(blockWords.slice(0,200).join(' ')) : 0;
        local=(1-weight)*anchor+weight*(blockPool?.region(0,blockWords.length) ?? 0);
      }
      const coverage = Math.min(1,mass/blockWords.length);
      const region=local+pool.weight*(pool.region(begin,wordOffset)-local);
      const pooled = 0.55*region+0.45*local;
      const value=pooled+0.3*coverage*((mass?votes/mass:0.5)-pooled);
      paragraph=evidence(value,(blockWords.length<50 && coverage<0.5) ||
        (value>=0.35 && value<=0.65) || (value-0.5)*(region-0.5)<0);
    } else if (blockWords.length < 50) {
      paragraph = evidence(0.5, true);
    } else if (shortEnglish) {
      const blockScore = blend(blockWords.join(' '));
      paragraph = evidence(blockScore, blockScore >= 0.4 && blockScore <= 0.6);
    } else {
      paragraph = evidence(score(blockWords.join(' ')));
    }
    paragraphs.push({index:paragraphs.length,sentenceRange:[i,j],...paragraph});
    i=j+1;
  }
  const highlights=sentences.filter(s=>s.verdict==='likely-ai').map(({start,end,text,verdict,confidence,explanation})=>({start,end,text,verdict,confidence,reason:explanation}));
  const flagged=highlights.length;
  const contentType=options.contentType||'auto';
  const scanDate=new Date().toISOString();
  const limits=['The score measures model evidence, not the fraction written by AI. Confidence indicates distance from the decision boundary, not verified accuracy.',
    'Isolated sentence flags can miss AI writing or highlight human writing. Verify them against the original source.',
    'Highlights need sentence-level support. Unmarked text has no confirmed authorship. Mixed authorship, humanization and generator identity are not separately estimated.'];
  if (pool) limits.push('English passage scores between 40% and 60% before rounding are inconclusive.');
  if (shortEnglish) limits.push('Short English texts use style evidence. Scores from 40% to 60% before rounding are inconclusive. Short passages are especially sensitive to editing.');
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
        : shortEnglish ? 'Balanced checks the passage and its later words, with extra checks on short excerpts. Sentence highlights are assessed separately.'
        : wordCount > 200 && code === 'en' ? 'Balanced gradually shifts to overlapping passages with equal weight per word. Local labels require additional support.' : 'Standard uses the unrounded document score above 0.5. Highlights are assessed separately.',
      factors:sentences.length?[{label:flagged+' of '+sentences.length+' sentence contexts flagged',impact:'moderate',direction:flagged===sentences.length?'ai':'mixed'}]:[]},
    limitations:limits,scanDate,metadata:{detectorVersion:'BIE-V2',modelVersion:'BIE-V2.11-preview',classifierVersion:CLASSIFIER_VERSION,languagePipelineVersion:'lang-v3',calibrationVersion:'uncalibrated',requestId:crypto.randomUUID(),contentType,inputLength:text.length,wordCount,languageCode:code,analyzedAt:scanDate}
  };
}
