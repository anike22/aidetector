// Node 24, offline only. Run from repository root. No request handlers or billing.
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {deflateRawSync} from 'node:zlib'
import assert from 'node:assert/strict'
globalThis.fetch = () => { throw Error('network disabled') }
registerHooks({
  resolve(spec, context, next) {
    if (spec.startsWith('.') && context.parentURL?.includes('/src/lib/detection/')) {
      if(spec.endsWith('.json')) return next(spec,{...context,importAttributes:{type:'json'}})
      if(!spec.endsWith('.ts')) spec += '.ts'
    }
    return next(spec,context)
  },
  load(url,context,next){
    if(url.endsWith('.json'))return next(url,{...context,importAttributes:{type:'json'}})
    if(url.endsWith('/detection/detectorApi.ts'))
      return {shortCircuit:true,format:'module',source:'export function analyzeText(){throw Error("billing disabled")}'}
    return next(url,context)
  }
})
const {analyzeAdvancedText: analyze}=await import('../../src/lib/detection/engine.ts')
const {analyzeAIRisk: high}=await import('../../src/lib/detection/medoAggressiveRisk.ts')
const {BUILTIN_SAMPLES: samples}=await import('../../src/lib/detection/benchmark.ts')
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex')
const mean=a=>a.reduce((x,y)=>x+y,0)/Math.max(a.length,1)
const spread=a=>{const m=mean(a);return Math.sqrt(mean(a.map(x=>(x-m)**2)))}
const words=s=>s.normalize('NFC').toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}’']*/gu)??[]
function prepare(text,lang){
  assert(text.length<=100000 && text.trim())
  const segmenter=new Intl.Segmenter(lang,{granularity:'sentence'})
  const spans=[]
  let code=false, refs=false
  const seen=new Set()
  for(const line of text.matchAll(/[^\r\n]+/g)){
    const raw=line[0], key=raw.trim().normalize('NFC')
    if(/^(```|~~~)/.test(key)){code=!code;continue}
    if(/^(references|bibliography|referencias|bibliographie):?$/i.test(key)) refs=true
    if(code||refs||/^(>|\||\$\$)|\|.*\|/.test(key)||seen.has(key))continue
    seen.add(key)
    for(const {index,segment} of segmenter.segment(raw)){
      const start=line.index+index+segment.length-segment.trimStart().length
      const value=segment.trim()
      if(!value||/^["“«].*["”»]$/u.test(value))continue
      spans.push({start,end:start+value.length,value})
    }
  }
  return spans
}
function features(text,lang,r){
  const spans=prepare(text,lang)
  const tokens=spans.map(s=>words(s.value)), all=tokens.flat(), n=all.length
  if(n<50||spans.length<3||lang!==r.language.primary?.code)return null
  const counts=new Map()
  for(const w of all)counts.set(w,(counts.get(w)||0)+1)
  const entropy=-[...counts.values()].reduce((sum,c)=>sum+c/n*Math.log2(c/n),0)
  const lengths=tokens.map(t=>t.length)
  const triples=all.slice(2).map((_,i)=>all.slice(i,i+3).join(' '))
  const overlap=tokens.slice(1).map((t,i)=>{
    const before=new Set(tokens[i])
    return mean(t.map(w=>Number(before.has(w))))
  })
  const clean=spans.map(s=>s.value).join('\n')
  const a=r.overall
  return [
    [a.aiProbability,a.humanProbability,a.mixedProbability,a.adjustedAiRisk].map(v=>v/100),
    [entropy,counts.size/n,1-new Set(triples).size/triples.length,deflateRawSync(clean).length/Buffer.byteLength(clean)],
    [spread(lengths)/mean(lengths),mean(overlap),spread(overlap),(clean.match(/\p{P}/gu)||[]).length/n],
    [mean(r.sentences.map(s=>s.aiProbability/100)),spread(r.sentences.map(s=>s.aiProbability/100))]
  ]
}
const sigmoid=z=>1/(1+Math.exp(-z))
function fit(rows){
  assert(new Set(rows.map(r=>r.y)).size===2,'both classes required')
  const cols=rows[0].x.map((_,i)=>rows.map(r=>r.x[i]))
  const mu=cols.map(mean),scale=cols.map(c=>spread(c)||1)
  const transform=x=>[1,...x.map((v,i)=>(v-mu[i])/scale[i])]
  const X=rows.map(r=>transform(r.x)), w=X[0].map(()=>0)
  const score=x=>x.reduce((s,v,i)=>s+v*w[i],0)
  for(let k=0;k<250;k++){
    const grad=w.map((v,i)=>i?v*.01:0)
    X.forEach((x,i)=>{
      const delta=(sigmoid(score(x))-rows[i].y)/X.length
      x.forEach((v,j)=>grad[j]+=v*delta)
    })
    grad.forEach((v,j)=>w[j]-=.15*v)
  }
  return x=>score(transform(x))
}
function train(rows,omit=-1){
  const part=s=>rows.filter(r=>r.split===s&&r.blocks)
  const trainSet=part('train'), calibration=part('calibration'), validation=part('validation')
  const base=data=>{
    const models=[0,1,2,3].filter(i=>i!==omit).map(i=>{
      const model=fit(data.map(r=>({x:r.blocks[i],y:r.y})))
      return r=>model(r.blocks[i])
    })
    return r=>models.map(m=>m(r))
  }
  const oof=[]
  for(let i=0;i<5;i++){
    const predict=base(trainSet.filter(r=>r.fold!==i))
    for(const r of trainSet.filter(r=>r.fold===i))oof.push({x:predict(r),y:r.y})
  }
  const stack=fit(oof), predict=base(trainSet)
  const logit=r=>[stack(predict(r))]
  const platt=fit(calibration.map(r=>({x:logit(r),y:r.y})))
  const prob=r=>sigmoid(platt(logit(r)))
  const scores=y=>validation.filter(r=>r.y===y).map(prob).sort((a,b)=>a-b)
  const h=scores(0),a=scores(1)
  assert(h.length>=600&&a.length>=100,'insufficient validation per language')
  const upper=Math.max(.5,h[Math.ceil(h.length*.995)-1])
  const lower=Math.min(.5,a[Math.floor(a.length*.01)])
  return r=>{
    if(!r.blocks)return {decision:'uncertain',p:null}
    const p=prob(r)
    assert(Number.isFinite(p))
    return {decision:p>upper?'ai':p<lower?'human':'uncertain',p}
  }
}
function report(rows,predict){
  const out=rows.map(r=>({...predict(r),y:r.y}))
  const hits=(y,d)=>out.filter(r=>r.y===y&&r.decision===d).length
  const ratio=(k,n)=>{
    if(!n)return null
    const p=k/n,z=1.96,b=z*z/n,m=(p+b/2)/(1+b),e=z*Math.sqrt((p*(1-p)+b/4)/n)/(1+b)
    return {k,n,rate:p,wilson95:[Math.max(0,m-e),Math.min(1,m+e)]}
  }
  const tp=hits(1,'ai'),fp=hits(0,'ai'),tn=hits(0,'human'),n=rows.length
  const pos=rows.filter(r=>r.y).length
  const scored=out.filter(r=>r.p!==null)
  let ece=0
  for(let i=0;i<10;i++){
    const bin=scored.filter(r=>Math.min(9,Math.floor(r.p*10))===i)
    ece+=Math.abs(bin.reduce((s,r)=>s+r.p-r.y,0))/scored.length
  }
  return {accuracy:ratio(tp+tn,n),falsePositive:ratio(fp,n-pos),recognition:ratio(tn,n-pos),
    recall:ratio(tp,pos),precision:ratio(tp,tp+fp),uncertain:ratio(hits(0,'uncertain')+hits(1,'uncertain'),n),
    scored:scored.length,ece:scored.length?ece:null}
}
async function dataset(path){
  const records=readFileSync(path,'utf8').trim().split(/\r?\n/).map(s=>JSON.parse(s))
  const groups=new Map(), unique=new Set(), languages=new Map()
  for(const r of records){
    assert(r.verified===true&&r.permitted===true&&r.provenance&&r.genre&&r.language)
    assert(['human','ai'].includes(r.label)&&['train','calibration','validation','test'].includes(r.split))
    if(r.split==='train')assert([0,1,2,3,4].includes(r.fold))
    for(const field of ['author','source','topic','cluster']){
      assert(typeof r[field]==='string'&&r[field].trim())
      const key=field+':'+r[field].trim().toLowerCase(),group=r.split==='train'?r.fold:r.split
      assert(!groups.has(key)||groups.get(key)===group,'split or fold leakage')
      groups.set(key,group)
    }
    const key=hash(words(r.text))
    assert(!unique.has(key),'duplicate')
    unique.add(key)
    const result=await analyze(r.text)
    const entry={split:r.split,fold:r.fold,y:Number(r.label==='ai'),blocks:features(r.text,r.language,result)}
    if(!languages.has(r.language))languages.set(r.language,[])
    languages.get(r.language).push(entry)
  }
  for(const [language,rows] of languages){
    const test=rows.filter(r=>r.split==='test')
    assert(new Set(test.map(r=>r.y)).size===2)
    for(const omit of [-1,0,1,2,3])console.log(language,omit,report(test,train(rows,omit)))
  }
}
const snapshot=()=>hash(samples.map(s=>high(s.text)))
const before=snapshot(),times=[]
for(const s of samples){
  const run=()=>analyze(s.text,{contentType:s.contentType})
  const t=performance.now(),r=await run()
  times.push(performance.now()-t)
  const stable=r=>[r.overall,r.sentences,r.paragraphs,r.highlights]
  assert.deepEqual(stable(r),stable(await run()))
  const blocks=features(s.text,s.languageCode,r)
  if(blocks)assert(blocks.flat().every(Number.isFinite))
  console.log(s.id,s.label,r.overall.verdict,r.overall.aiProbability,high(s.text).aiScore)
}
const sample='  😀 Ẹ káàárọ̀.\r\n> quote\nHello there!\nHello there!\nReferences\nignored'
const spans=prepare(sample,'en')
assert.equal(spans.length,2)
for(const s of spans)assert.equal(sample.slice(s.start,s.end),s.value)
assert.throws(()=>train([]))
if(process.argv[2])await dataset(process.argv[2])
assert.equal(snapshot(),before)
console.log({highSnapshot:before,maxMs:Math.max(...times),rss:process.memoryUsage().rss})
assert.equal(before,'fb1df7c1390ea74ce911b8c4f6fdd76d9e4d865282f9eb3d694268adeb3968f9')
// Numerical unit tests only. No generated documents or performance claims.
const checks=[]
for(const [split,count] of [['train',20],['calibration',10],['validation',1200]]){
  for(let i=0;i<count;i++){
    const y=i%2
    checks.push({split,fold:i%5,y,blocks:[[y],[1-y],[0],[y]]})
  }
}
for(const omit of [-1,0,1,2,3]){
  const predict=train(checks,omit)
  assert(predict(checks[0]).p<predict(checks[1]).p)
  assert.equal(predict({blocks:null}).decision,'uncertain')
  assert.equal(report([{blocks:null,y:0}],predict).uncertain.rate,1)
}
