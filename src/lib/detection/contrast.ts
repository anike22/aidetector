import {lineLogit} from './lineEvidence';

function tokens(s:string) {
  return s.toLowerCase().match(/\p{L}+(?:['’]\p{L}+)*/gu) ?? [];
}
function counts(a:string[]) {
  const m=new Map<string,number>();
  for (const k of a) m.set(k,(m.get(k)??0)+1);
  return m;
}
export function contextFeatures(parts:string[]) {
  const all=parts.map(tokens);
  const freq=counts(all.flat());
  const trigrams=(s:string)=>{const a=s.toLowerCase().replace(/[“”]/g,'"').replace(/[‘’]/g,"'");return Array.from({length:Math.max(0,a.length-2)},(_,j)=>a.slice(j,j+3))};
  const grams=parts.map(trigrams);
  const profile=counts(grams.flat());
  const start=counts(all.map(a=>a[0]??''));
  const pairs=all.map(a=>a.slice(1).map((w,k)=>a[k]+' '+w));
  const pairFreq=counts(pairs.flat());
  const total=all.reduce((v,a)=>v+a.length,0);
  return parts.map((s,i)=>{
    const words=all[i], n=words.length;
    if(n<9||n>48||!/[.!?][”"’']?$/u.test(s))return null;
    const own=counts(words);
    const left=all.slice(Math.max(0,i-4),i).flat();
    const right=all.slice(i+1,i+5).flat();
    const near=new Set([...left,...right]);
    const ratio=(test:(w:string)=>boolean)=>words.filter(test).length/n;
    const prev=new Set(left), next=new Set(right);
    const novel=(w:string)=>freq.get(w)===own.get(w);
    const roots=new Set([...near].map(w=>w.slice(0,4)));
    const content=words.filter(w=>w.length>=4);
    const fresh=content.filter(w=>!roots.has(w.slice(0,4)));
    const punct=(r:RegExp)=>(s.match(r)||[]).length;
    const g=grams[i],self=counts(g),p=pairs[i];
    const remainder=Math.max(1,total-n);
    const rarity=g.reduce((sum,k)=>sum+Math.log(1+(profile.get(k)??0)-(self.get(k)??0)),0)/Math.max(1,g.length);
    const central=all.slice(Math.max(0,i-2),i).flat().concat(all.slice(i+1,i+3).flat());
    const overlap=new Set(central.filter(w=>w.length>=4));
    const follow=all[i+1]??[];
    const head=words[0];
    const shares=(a:string[],b:string[])=>a.filter(w=>w.length>=4&&b.includes(w)).length/Math.sqrt(Math.max(1,a.length*b.length));
    const before=all[i-1]??[];
    return [lineLogit(s),Math.log(n),ratio(novel),ratio(w=>w.length>=5&&novel(w)),
      ratio(w=>w.length<4&&novel(w)),ratio(w=>prev.has(w)),ratio(w=>next.has(w)),
      ratio(w=>!near.has(w)&&!novel(w)),ratio(w=>w.length>4&&near.has(w)),
      fresh.length/Math.max(1,content.length),punct(/[,:;—]/g)/n,punct(/["“”!?]/g),
      punct(/\b[A-Z]/g)/n,ratio(w=>/^(i|me|we|my|us|our|your|you)$/.test(w)),
      ratio(w=>/^(the|a|an)$/.test(w)),ratio(w=>/^(and|but|or|then|so)$/.test(w)),
      ratio(w=>/^(she|he|it|they|there|this|that|his|her|its|their)$/.test(w)),
      ratio(w=>w.endsWith('ed')),ratio(w=>w.endsWith('ly')),ratio(w=>w.endsWith('ing')),
      ratio(w=>w.length>=7),ratio(w=>/[’']/.test(w)),ratio(w=>/^(as|of|for|in|from|to|at|with|on|by|into)$/.test(w)),
      Math.log(remainder),rarity,g.filter(k=>profile.get(k)===self.get(k)).length/Math.max(1,g.length),
      ratio(w=>w.length>3&&overlap.has(w)),ratio(w=>w.length>=4&&(freq.get(w)??0)>3),
      p.filter(k=>(pairFreq.get(k)??0)>1).length/n,Math.log(start.get(head)??1),
      shares(before,follow)-shares(words,before)-shares(words,follow),
      ratio(w=>w.length>=4&&w.length<=7&&novel(w)),
      words.reduce((sum,w)=>sum+Math.log(1+(freq.get(w)??0)-(own.get(w)??0)),0)/n,
      /^(and|so|if|but|then|or|because|also|yet|for|however|nor|that|this|these|such|which|he|she|they|it)$/.test(head)?1:0,
      Math.abs(n-central.length/4)/Math.max(10,n),/^[“"‘']/.test(s)?1:0,
      ratio(w=>w==='the'&&((freq.get(w)??0)/total)<0.035)];
  });
}
