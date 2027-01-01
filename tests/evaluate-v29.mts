import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {analyzeBalancedV2} from '../src/lib/detection/balancedV2';
const samples=JSON.parse(readFileSync(process.argv[2],'utf8'));
for (const {id,text,ranges=[]} of samples) {
  const words=text.trim().split(/\s+/);
  const lengths=[0,250,72].filter(n=>!n||(!ranges.length&&n<words.length));
  for(const n of lengths){
    const value=n?words.slice(0,n).join(' '):text;
    const record={id,sha256:createHash('sha256').update(value).digest('hex'),words:n||words.length};
    try {
      const r=await analyzeBalancedV2(value);
      for (const h of r.highlights) {
        if(value.slice(h.start,h.end)!==h.text) throw Error('Highlight offset mismatch');
      }
      const exact=r.highlights.filter(h=>ranges.some(([l,u]:number[])=>h.start===l&&h.end===u));
      console.log(JSON.stringify({...record,verdict:r.overall.verdict,evidence:r.overall.aiProbability,
        scoredWords:r.textSufficiency.wordCount,highlights:r.highlights.length,exactHits:exact.length}));
    } catch(e){
      if(!(e instanceof Error)||!e.message.includes('at least 50 words'))throw e;
      console.log(JSON.stringify({...record,verdict:'insufficient',reason:e.message}));
    }
  }
}
