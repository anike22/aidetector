import * as academic from './academicLexicon';
import * as sentence from './sentenceLexicon';
function project(items:string[],dict:Record<string,number[]>,bias:number){
  const counts=new Map<string,number>();
  for(const item of items) if(Object.prototype.hasOwnProperty.call(dict,item)) counts.set(item,(counts.get(item)??0)+1);
  let dot=0,sum=0;
  for(const [key,n] of counts) {
    const [idf,coef]=dict[key];
    const tf=(1+Math.log(n))*idf;
    dot+=coef*tf;
    sum+=tf*tf;
  }
  return bias+(sum?dot/Math.sqrt(sum):0);
}
export function lexicalSupport(text:string,scope:'sentence'|'academic'){
 const m=scope==='sentence'?sentence:academic;
 const clean=text.toLowerCase().replace(/[“”]/g,'"').replace(/[‘’]/g,"'");
 const chars=Array.from(clean);
 const grams=chars.slice(2).map((c,i)=>chars[i]+chars[i+1]+c);
 const tokens:string[]=clean.match(/[\p{L}\p{N}_]+/gu)??[];
 const phrases=tokens.concat(tokens.slice(1).map((w,j)=>tokens[j]+' '+w));
 return project(phrases,m.words,m.bias)+project(grams,m.grams,0);
}
import {bias as formBias,dict as formDict} from './formWeights';
export function formScore(text:string){
 const tokens=(text.toLowerCase().match(/[a-z]+|[.,!?;:]/g)??[]).map(w=>w.length<5?w:'_'+w.slice(-3));
 return project(tokens.concat(tokens.slice(1).map((w,i)=>tokens[i]+' '+w)),formDict,formBias);
}
