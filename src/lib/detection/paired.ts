import {genreBias,genreDict} from './genreWeights';
import {safeBias,safeDict} from './safeWeights';
import {essayBias,essayDict} from './essayWeights';
import {charBias,wordBias,charDict,wordDict} from './pairWeights';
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
export function pairedSignals(text:string) {
  const clean=text.toLowerCase().replace(/[“”]/g,'"').replace(/[‘’]/g,"'");
  const chars=Array.from(clean),grams=chars.slice(2).map((c,i)=>chars[i]+chars[i+1]+c);
  const tokens:string[]=clean.match(/[\p{L}\p{N}_]{2,}/gu)??[];
  const phrases=[...tokens,...tokens.slice(1).map((w,j)=>tokens[j]+" "+w)];
  const essay=project(phrases,essayDict,essayBias);
  const safe=project(phrases,safeDict,safeBias);
  const genre=project(phrases,genreDict,genreBias);
  return [project(grams,charDict,charBias),project(tokens,wordDict,wordBias),essay,safe,genre];
}
