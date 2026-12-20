import {useRef,useState} from 'react';
import shapes from './states.json';

function Copy({value,label}:{value:string; label:string}){
  const [message,set]=useState('');
  return <span className="ig-copy"><button type="button" aria-label={'Copy '+label} onClick={async()=>{
    try{await navigator.clipboard.writeText(value);set('Copied');window.setTimeout(()=>set(''),1800)}catch{set('Select the text and use Copy.')}
  }}>Copy {label}</button><small role="status">{message}</small></span>
}
const examples=[
 ['Standard Igbo','Ndị obodo gbakọtara n’ụlọ akwụkwọ ka ha kparịta maka mmiri.','The community gathered at the school to discuss water.','A news brief names the participants, place and purpose. Another reporter following that order might produce a similar sentence. Check the meeting notes.'],
 ['Igbo with diacritics','Ọ zụtara ákwà n’ahịa ka o jiri ya kwaa uwe.','She bought cloth at the market to make a garment.','The tones on ákwà identify cloth. The reference to sewing also supplies context. The English translator chose a gender that the Igbo pronoun alone does not specify.'],
 ['Informal Igbo','Mama, abịala m. Aga m akpọ gị ma m rute n’ụlọ.','Mum, I’ve arrived. I’ll call you when I get home.','A personal message leaves the arrival point implicit. Two short sentences give little evidence about the writer.'],
 ['Igbo and English','Biko, ziga m invoice ahụ tupu ụlọ akụ emechie.','Please send me that invoice before the bank closes.','An English business noun fits into an Igbo request. Ask which term the team uses on its forms before reading the switch as an editing seam.'],
 ['Igbo proverbs','Nna m sịrị m, “Onye ajụjụ anaghị efu ụzọ.”','My father told me, “Someone who asks questions will find the way.”','A narrator recalls advice through a familiar saying. Its fixed wording can recur in unrelated stories. Look at how the narrator applies it.'],
 ['Academic Igbo','N’ime ndị iri abụọ anyị gbara ajụjụ ọnụ, mmadụ asatọ kwuru na ha na-agụ akụkọ n’Ịntanet.','Of the twenty people we interviewed, eight said they read news online.','A research summary follows a predictable reporting convention. The numbers are fictional. In a real report, check the tally and interview protocol.']
];
export function Examples(){
 const [active,set]=useState(0);
 const group=useRef<HTMLDivElement>(null);
 return <section id="examples"><h2>Explore Igbo writing examples</h2>
 <p>These short AI-generated teaching examples include a traditional saying. The translations are editorial drafts. None has been scored or independently reviewed. Copying an example leaves your detector input alone.</p>
 <div className="ig-tabs" role="tablist" aria-label="Writing contexts" ref={group}>{examples.map(([name],i)=>
 <button type="button" key={name} id={'ig-tab-'+i} role="tab" aria-selected={i===active} tabIndex={i===active?0:-1} aria-controls={'ig-panel-'+i} onClick={()=>set(i)}
 onKeyDown={e=>{
 const next=({ArrowRight:(i+1)%6,ArrowLeft:(i+5)%6,Home:0,End:5} as Record<string,number>)[e.key];
 if(next!==undefined){e.preventDefault();set(next);group.current?.querySelectorAll('button')[next].focus()}
 }}>{name}</button>)}</div>
 {examples.map(([name,ig,en,note],i)=><div key={name} role="tabpanel" tabIndex={0} aria-labelledby={'ig-tab-'+i} id={'ig-panel-'+i} hidden={active!==i} className="ig-example">
 <h3>{name}</h3><p lang="ig">{ig}</p><p><i>{en}</i></p><p>{note}</p><Copy value={ig} label="example"/></div>)}
 </section>
}
export function Characters(){
 return <section id="letters"><h2>Igbo letters and tone marks</h2>
 <p>A dot below a vowel is part of the letter. A dot above n marks a different consonant. These distinctions survive a change of case. Use the buttons to copy a single character into a document. This guide never reads or rewrites your draft.</p>
 <div className="ig-letters">{[['ị','Ị','ịmụ','to learn','Vowel · dot below'],['ọ','Ọ','ọkụ','fire','Vowel · dot below'],['ụ','Ụ','ụlọ','house','Vowel · dot below'],['ṅ','Ṅ','ṅụọ','drink!','Nasal · dot above']].map(([l,u,word,gloss,note])=><div key={l}>
 <b lang="ig">{l} {u}</b><small>{note}</small><p><span lang="ig">{word}</span> · {gloss}</p>
 {[l,u].map(ch=><div key={ch}><Copy value={ch} label={ch}/><code>U+{ch.charCodeAt(0).toString(16).toUpperCase()}</code></div>)}</div>)}</div>
 <p>Compare I with Ị, O with Ọ, U with Ụ and N with Ṅ. The word <span lang="ig">ụlọ</span> contains two dotted vowels. A phone that replaces them with plain letters changes the spelling even if a reader can infer the intended word.</p>
 <h3>Four readings of <span lang="ig">akwa</span></h3>
 <figure className="ig-tone">{[['àkwá','egg',28,6],['àkwà','bed',28,28],['ákwà','cloth',6,28],['ákwá','cry',6,6]].map(([word,en,y,z])=><div key={word}>
 <svg viewBox="0 0 90 34" width="90" height="34" aria-hidden="true"><path d={'M5 '+y+' H30 L60 '+z+' H85'} fill="none" stroke="#146e62" strokeWidth="4" strokeLinecap="round"/></svg><strong lang="ig">{word}</strong><span>{en}</span></div>)}</figure>
 <p>Read each line from left to right. An acute accent marks a high tone and a grave accent marks a low tone here. These are schematic levels, not recordings. Compare the <a href="https://elias.unix.fas.harvard.edu/languages/Igbo/Beginning/2/IGBO-SOUNDS-AND-TONES">Harvard ELIAS tone lesson</a>. Tone marking varies with purpose. A dictionary often supplies information that a reader of a family message can recover from context.</p>
 <p>Unicode can represent a dotted vowel as one character or as a base letter followed by a combining mark. Two copies can look alike yet contain different sequences. Compare the source and the export side by side. If marks disappear, try a font that supports them before editing any words.</p></section>
}
const regions:Record<string,[string,string]>={
 Enugu:['Nsukka and northern varieties','A story recorded around Nsukka may pass through an interviewer, a transcriber and a school editor. Record the locality, such as Ede-Oballa, Lejja or Opi, and ask which local words survived the edit. A town name alone cannot establish a distinct dialect. Enugu city also brings speakers of many varieties together.'],
 Anambra:['Onitsha, Awka and Nnewi','A market interview in Onitsha may use a local expression that an editor replaces with a shared written form. Compare the quoted words and the reporter’s paraphrase. A publication address in Awka or Nnewi does not identify the speaker’s variety.'],
 Imo:['Owerri and surrounding communities','A spelling chosen to suggest pronunciation in a play may differ from a textbook form. Check whether the same character speaks consistently across scenes. The author may deliberately shift to a more formal register for a public announcement.'],
 Abia:['Umuahia, Aba and Arochukwu','Record who supplied a term in an oral history. A transcript prepared in Umuahia may include speakers from Arochukwu and quotations collected in Aba. Read each voice separately before attributing a change in vocabulary to the editor.'],
 Ebonyi:['Abakaliki and neighbouring areas','An interviewer may repeat a question using a different word after a participant asks for clarification. Keep both turns of the exchange. An edited account that retains only the answer can hide the reason for a shift in vocabulary.'],
 Delta:['Anioma communities','Some Igbo-speaking communities live west of the Niger. When reading an Anioma family account, preserve the family’s own name for its variety. Avoid assigning every speaker in Delta a single language on the basis of a state boundary.'],
 Rivers:['Multilingual settings in Rivers','Igbo is among the languages used in parts of Rivers. Language identities here are diverse. Ask contributors how they describe their speech and whether the text is a translation. The map makes no classification of neighbouring languages.']
};
export function MapGuide(){
 const [selected,set]=useState('Enugu');
 return <section id="dialects"><h2>Igbo dialects and regional writing</h2>
 <p>Select a state to highlight a reading note. The map shows administrative outlines in southern Nigeria. Its colours do not represent dialect boundaries, speaker numbers or detector coverage. All notes follow in text.</p>
 <div className="ig-map"><svg viewBox="0 0 425 364" role="group" aria-label="Seven states in southern Nigeria">
 {Object.entries(shapes).map(([name,[d,x,y]])=><g key={name} role="button" aria-label={name} aria-pressed={selected===name} tabIndex={0} onClick={()=>set(name)} onKeyDown={e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();set(name)}}}>
 <path d={String(d)} fill={selected===name?'#343a98':'#bbebe1'} stroke="white" strokeWidth="2"/>
 <text x={x} y={y} fill={selected===name?'white':'#123c47'} textAnchor="middle" fontSize="12" fontWeight="700">{name}</text></g>)}</svg>
 <div><div className="ig-tabs">{Object.keys(regions).map(name=><button type="button" key={name} aria-pressed={selected===name} onClick={()=>set(name)}>{name}</button>)}</div>
 <p role="status"><b>{regions[selected][0]}</b> · <a href={'#ig-'+selected}>Read the {selected} note ↓</a></p><small>QGIS world map, simplified state polygons. See the <a href="https://jolan.com.ng/index.php/home/article/download/30/27/25">geolinguistic survey</a> and IgboAPI research below.</small></div></div>
 {Object.entries(regions).map(([state,[name,note]])=><div key={state} id={'ig-'+state} className={selected===state?'ig-highlight':''}><h3>{name}</h3><p>{note}</p></div>)}</section>
}
