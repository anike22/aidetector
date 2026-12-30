import { textTooLong, TEXT_LIMIT_MESSAGE } from '../textDetectorLimits';
import type {AdvancedTextAnalysisResult, AnalysisOptions, SentenceVerdict, ParagraphVerdict, Verdict} from './types';
import {analyzeLanguage} from './languageLayer';
import {analyzeLinguistic, splitSentences} from './linguisticLayer';
import {analyzeStatistical} from './statisticalLayer';
import {score} from '../../pages/detector/biePreviewModel';

const normalize=(s:string)=>s.trim().replace(/\s+/gu,' ');
function classify(text:string) {
  const raw=score(normalize(text));
  if(!Number.isFinite(raw)||raw<0||raw>1) throw Error('Balanced analysis unavailable.');
  const aiProbability=Math.round(raw*100);
  const verdict:Verdict=raw>0.5?'likely-ai':raw===0.5?'inconclusive':'likely-human';
  return {aiProbability,humanProbability:100-aiProbability,mixedProbability:0,verdict,
    confidence:Math.round(Math.abs(2*raw-1)*100)};
}

export async function analyzeBalancedV2(text:string, options:AnalysisOptions={}):Promise<AdvancedTextAnalysisResult>{
  const clean=normalize(text);
  const wordCount=clean.split(' ').length;
  if(textTooLong(text))throw Error(TEXT_LIMIT_MESSAGE);
  if(wordCount<50)throw Error('Balanced needs at least 50 words.');
  const doc=classify(clean);
  const language=analyzeLanguage(text.trim(),options.languageHint);
  const code=language.primary?.code||'en';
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
  const memo=new Map<string,ReturnType<typeof classify>>();
  function passage(left:number,right:number){
    let count=0;
    for(let k=left;k<=right;k++)count+=spans[k].words;
    while(count<50&&(left>0||right+1<spans.length)){
      if(left>0)count+=spans[--left].words;
      if(right+1<spans.length)count+=spans[++right].words;
    }
    const key=left+'-'+right;
    let evidence=memo.get(key);
    if(!evidence){
      evidence=classify(text.slice(spans[left].start,spans[right].end));
      memo.set(key,evidence);
    }
    return evidence;
  }
  const sentences:SentenceVerdict[]=spans.map(({text,start,end},i)=>{
    const local=passage(Math.max(0,i-1),Math.min(spans.length-1,i+1));
    return {text,start,end,...local,languageCode:code,explanation:'Context score '+local.aiProbability+'% using this sentence and nearby writing. Individual authorship is uncertain.'};
  });
  const paragraphs:ParagraphVerdict[]=[];
  for(let i=0;i<spans.length;){
    let j=i;
    while(j+1<spans.length&&spans[j+1].block===spans[i].block)j++;
    paragraphs.push({index:paragraphs.length,sentenceRange:[i,j],...passage(i,j)});
    i=j+1;
  }
  const highlights=sentences.filter(s=>s.verdict==='likely-ai').map(({start,end,text,verdict,confidence,explanation})=>({start,end,text,verdict,confidence,reason:explanation}));
  const flagged=highlights.length;
  const contentType=options.contentType||'auto';
  const scanDate=new Date().toISOString();
  const limits=['The score measures model evidence, not the fraction written by AI. Confidence indicates distance from the decision boundary, not verified accuracy.',
    'Local scores use overlapping context. Mixed authorship, humanization and generator identity are not separately estimated.'];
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
    explanation:{simple:'Balanced scored the full document at '+doc.aiProbability+'%. '+flagged+' of '+sentences.length+' sentence contexts crossed the AI threshold.',
      technical:'Standard uses the unrounded document score above 0.5. Paragraphs and sentence windows are scored separately and never change the document result.',
      factors:sentences.length?[{label:flagged+' of '+sentences.length+' sentence contexts flagged',impact:'moderate',direction:flagged===0?'human':flagged===sentences.length?'ai':'mixed'}]:[]},
    limitations:limits,scanDate,metadata:{detectorVersion:'BIE-V2',modelVersion:'BIE-V2-standard',languagePipelineVersion:'lang-v3',calibrationVersion:'uncalibrated',requestId:crypto.randomUUID(),contentType,inputLength:text.length,wordCount,languageCode:code,analyzedAt:scanDate}
  };
}
