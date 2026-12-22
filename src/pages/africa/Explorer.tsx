import { useState } from 'react';
import { languages } from './languages';
import paths from './regions.json';

const areas = Object.entries(paths);
const fold = (s:string) => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
export function Atlas({active='',choose}:{active?:string;choose?:(region:string)=>void}) {
  return <svg viewBox="0 0 555 530" aria-hidden={!choose} aria-label={choose ? 'Filter the directory by region' : undefined} role={choose?'group':undefined}>
    {areas.map(([area,d],i)=><path key={area} d={d} stroke="white" strokeWidth="2"
      fill={['#5c62d6','#008473','#353f9b','#119b92','#28326a'][i]}
      opacity={!active||active===area?1:0.32}
      {...(choose ? {role:'button',tabIndex:0,'aria-label':area+' Africa','aria-pressed':area===active,
        onClick:()=>choose(area),onKeyDown:(e:React.KeyboardEvent)=>{if(['Enter',' '].includes(e.key)){e.preventDefault();choose(area)}}} : {})}/>)}
  </svg>
}
export default function Explorer(){
  const [query,search]=useState('');
  const [region,setRegion]=useState('');
  const [reverse,sort]=useState(false);
  const choose=(name:string)=>setRegion(name===region?'':name);
  const items=languages.filter(l=>(!region||l.regions.split(' ').includes(region))&&fold([l.name,l.native,l.code].join(' ')).includes(fold(query)));
  if(reverse) items.reverse();
  return <section id="languages" className="al-block">
    <div className="al-label">Language explorer</div><h2>Find a language or writing system</h2>
    <p>Search in English or by a local name. Selecting a region only filters these cards. It leaves your text and the detector settings alone.</p>
    <div className="al-key"><p><b>Language-specific calibration</b> The detector has settings for this language. Coverage can still vary by script and dialect.</p>
    <p><b>Identification only</b> The system has rules to recognise the language and uses general settings for scoring.</p>
    <p><b>Guide only</b> You can read about the language here. Accepting pasted text gives no assurance of specific support.</p></div>
    <div className="al-explore">
    <aside><h3>Explore by region</h3><Atlas active={region} choose={choose}/>
    <div className="al-chips">{areas.map(([name])=><button type="button" key={name} aria-pressed={region===name} onClick={()=>choose(name)}>{name} Africa</button>)}</div>
    <small>Geographic guide based on QGIS country outlines and <a href="https://unstats.un.org/unsd/methodology/m49/">UN regions</a>. Language communities cross boundaries. Cards may appear in more than one region.</small></aside>
    <div><div className="al-filters"><label>Language name or code<input type="search" value={query} placeholder="Try Yorùbá or ig" onChange={e=>search(e.target.value)}/></label>
    <button type="button" onClick={()=>sort(!reverse)} aria-label="Reverse alphabetical order">{reverse?'Z → A':'A → Z'}</button>
    <button type="button" onClick={()=>{search('');setRegion('');sort(false)}}>Reset</button></div>
    <p role="status">{items.length ? items.length+' of '+languages.length+' languages'+(region?' · '+region+' Africa':'') : 'No matches. Clear the region or try another spelling.'}</p>
    <div className="al-cards">{items.map(l=><article key={l.code}><span className={'al-status '+(l.status==='Guide only'?'al-muted':'')}>{l.status}</span>
    <h3>{l.code==='ig' ? 'Igbo AI Detector' : l.code==='yo' ? 'Yoruba AI Detector' : l.code==='ha' ? 'Hausa AI Detector' : l.code==='pcm' ? 'Nigerian Pidgin AI Detector' : l.code==='sw' ? 'Swahili AI Detector' : l.code==='am' ? 'Amharic AI Detector' : l.code==='lg' ? 'Luganda AI Detector' : l.code==='rw' ? 'Kinyarwanda AI Detector' : l.code==='so' ? 'Somali AI Detector' : l.code==='xh' ? 'Xhosa AI Detector' : l.code==='af' ? 'Afrikaans AI Detector' : l.code==='zu' ? 'Zulu AI Detector' : l.name} <small>· {l.code}</small></h3><bdi lang={l.code}>{l.native}</bdi>
    <small>{l.regions.split(' ').map(x=>x+' Africa').join(', ')} · {l.script}</small>
     {l.code==='ig' ? <>
      <p>Explore AI detection for Igbo essays, articles and other written content, including the challenges of dialects, diacritics and mixed-language writing.</p>
      <a href="/igbo-ai-detector">Open Igbo AI Detector</a>
    </> : l.code==='yo' ? <>
      <p>Explore AI detection for Yoruba essays, articles and assignments, including the challenges of tone marks, dialects and Yoruba-English writing.</p>
      <a href="/yoruba-ai-detector">Open Yoruba AI Detector</a>
    </> : l.code==='ha' ? <>
      <p>Explore AI detection for Hausa essays, articles and assignments, including the challenges of special characters, dialects, mixed-language writing and different writing systems.</p>
      <a href="/hausa-ai-detector">Open Hausa AI Detector</a>
    </> : l.code==='pcm' ? <>
      <p>Explore AI detection for Nigerian Pidgin writing, social media posts, articles and conversations, including informal spelling, local expressions and mixed-language content.</p>
      <a href="/pidgin-ai-detector">Open Pidgin AI Detector</a>
    </> : l.code==='sw' ? <>
      <p>Explore AI detection for Kiswahili essays, articles and assignments, including Swahili grammar, noun classes, regional variations and mixed-language writing.</p>
      <a href="/swahili-ai-detector">Open Swahili AI Detector</a>
    </> : l.code==='am' ? <>
      <p>Explore AI detection for Amharic essays, articles and assignments, including Ethiopic script, Amharic grammar, translation and mixed-language writing.</p>
      <a href="/amharic-ai-detector">Open Amharic AI Detector</a>
    </> : l.code==='lg' ? <><p>Explore doubled letters, vowel length and writing in Uganda.</p><a href="/luganda-ai-detector">Open Luganda AI Detector</a></> : l.code==='rw' ? <><p>Follow agreement across a sentence and compare Kinyarwanda with Kirundi, French and English.</p><a href="/kinyarwanda-ai-detector">Open Kinyarwanda AI Detector</a></> : l.code==='so' ? <><p>Compare short and long vowels, explore Somali poetry and read examples in Somali, English and Arabic.</p><a href="/somali-ai-detector">Open Somali AI Detector</a></> : l.code==='xh' ? <><p>Trace agreement from one learner to a class and compare isiXhosa with isiZulu and English.</p><a href="/xhosa-ai-detector">Open Xhosa AI Detector</a></> : l.code==='af' ? <>
      <p>Review Afrikaans texts and explore compounds, double negatives and writing in South Africa and Namibia.</p>
      <a href="/afrikaans-ai-detector">Open Afrikaans AI Detector</a>
    </> : l.code==='zu' ? <>
      <p>Explore AI detection for isiZulu essays, articles and assignments, including Zulu grammar, noun classes, click consonants and mixed-language writing.</p>
      <a href="/zulu-ai-detector">Open Zulu AI Detector</a>
    </> : <p>{l.note}</p>}</article>)}</div></div></div>
  </section>
}
