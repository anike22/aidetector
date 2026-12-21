import {useRef,useState} from 'react';
import {words} from './words';
import areas from './areas.json';

function Copy({value}:{value:string}){
 const [msg,set]=useState('');
 return <span className="pcm-copy"><button type="button" aria-label={'Copy '+value} onClick={async()=>{
 try{await navigator.clipboard.writeText(value);set('Copied');window.setTimeout(()=>set(''),1400)}
 catch{set('Select the text to copy it.')}
 }}>Copy</button><small role="status">{msg}</small></span>
}
const categories=[...new Set(words.map(w=>w[4]))].sort();
const alphabet=[...new Set(words.map(w=>w[0][0]))];
export function Dictionary(){
 const [query,search]=useState('');
 const [category,filter]=useState('');
 const [letter,pick]=useState('');
 const results=words.filter(([term,meaning,,,group,plural])=>(!category||group===category)&&term.startsWith(letter)&&(term+' '+meaning+' '+(plural||'')).toLowerCase().includes(query.trim().toLowerCase()));
 return <section id="dictionary"><div className="al-label">Kamusi · Word finder</div><h2>Kiswahili dictionary</h2>
 <p>Search in either language. Try “teacher” or “walimu”. Numbers after a plural show singular and plural noun classes where given. Each translation illustrates one use.</p>
 <div className="pcm-controls pcm-search">
 <label>Kiswahili or English<input type="search" value={query} onChange={e=>search(e.target.value)} placeholder="Try mwalimu or teacher"/></label>
 <label>Category<select value={category} onChange={e=>filter(e.target.value)}><option value="">All categories</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
 <button type="button" onClick={()=>{search('');filter('');pick('')}}>Reset</button></div>
 <div role="group" aria-label="First letter" className="pcm-controls pcm-alpha">{['',...alphabet].map(l=><button type="button" key={l} aria-pressed={letter===l} onClick={()=>pick(l)}>{l||'All'}</button>)}</div>
 <p role="status">{results.length?results.length+' of '+words.length+' expressions · Scroll inside the list to read more.':'No matching expressions. Reset the filters or try another spelling.'}</p>
 <div className="pcm-list" role="region" aria-label="Dictionary results" tabIndex={0} key={JSON.stringify([query,category,letter])}>{results.map(([term,meaning,sample,note,group,plural])=><div key={term}>
 <div className="pcm-row"><strong lang="sw">{term}</strong><Copy value={term}/></div><small>{group}</small><b>{meaning}</b>
 {plural&&<small>Plural · {plural}</small>}<p lang="sw">{sample}</p>{note}</div>)}</div>
 </section>
}

const writing=[
 ['Kiswahili Sanifu','Mkutano utaanza saa tatu asubuhi. Kila mshiriki alete daftari lake.','The meeting begins at nine in the morning. Each participant should bring a notebook.','A notice uses a conventional time expression. A literal reading of the number misses the local clock.'],
 ['Conversation','Umefika? Niko pale tulipokutana jana.','Have you arrived? I’m where we met yesterday.','Two friends know the place. A short extract loses their shared reference.'],
 ['Academic','Kati ya visima sita tulivyotembelea, viwili vilikuwa vimekauka.','Of the six wells we visited, two had dried up.','In this fictional field report, vi- links the count to wells. Repetition serves agreement.'],
 ['Insha','Nilipofungua bahasha, mbegu tatu zilianguka mezani. Babu hakutuma barua.','When I opened the envelope, three seeds fell onto the table. Grandfather had sent no letter.','A composition opens with a puzzle. Specific details can also be invented.'],
 ['Kenya','Tukutane kituoni kabla ya kupanda matatu kwenda mjini.','Let’s meet at the stop before taking a minibus to town.','A Kenyan travel plan uses matatu. A vehicle name cannot identify a writer’s origin.','sw-KE'],
 ['Tanzania','Nimeshuka kwenye daladala. Nivuke barabara?','I’ve got off the minibus. Should I cross the road?','A Tanzanian visitor asks for directions. The local transport word alone carries little evidence of authorship.','sw-TZ'],
 ['Swahili + English','Baada ya kuandika jina lako, bonyeza “Save draft”.','After typing your name, press “Save draft”.','The quoted label matches the interface. Translating it would make the instruction harder to follow.'],
 ['Sheng','Niaje, buda? Leo tuko rada.','How’s it going, mate? We’re alert today.','One possible Nairobi exchange. Rada can carry other senses in another group. Ask a speaker before interpreting this brief line.','sw-KE'],
 ['News','Kivuko kiliondoka kabla ya mvua kuanza, alisema nahodha.','The ferry left before the rain began, the captain said.','A fictional news lead uses a standard attribution. Check the interview before relying on it.'],
 ['Business','Tafadhali thibitisha idadi ya masanduku kabla hatujatuma mzigo.','Please confirm the number of boxes before we dispatch the shipment.','A stock request uses a polite formula that may recur across orders.'],
 ['Storytelling','Kila jioni, Asha aliweka kikombe cha pili mezani. Siku moja kilijaa bila yeye kujua.','Every evening Asha set a second cup on the table. One day it filled without her knowing.','A storyteller uses repetition to set up a surprise. The pattern alone says little about its source.'],
 ['Methali','Bibi aliona sarafu yangu moja akatabasamu. “Haba na haba hujaza kibaba.”','Grandmother saw my single coin and smiled. “Little by little the measure fills.”','An original scene frames a traditional saying. Treat familiar wording separately from the scene.']
];
const grammar=[
 ['Ninakupenda','Ni|na|ku|pend|a','I love you.','Compare Anakupenda. Only the subject changes.'],
 ['Ninasoma','Ni|na||som|a','I am reading.','Soma can also mean study. A book or a course helps resolve the sense.'],
 ['Tunasoma','Tu|na||som|a','We are reading.','Compare Ninasoma. Tu- includes the speaker in a group.'],
 ['Wanasoma','Wa|na||som|a','They are reading.','Compare Tunasoma. The speaker now describes another group.'],
 ['Nilisoma','Ni|li||som|a','I read in the past.','Compare Nitasoma. The time changes inside the word.'],
 ['Nitasoma','Ni|ta||som|a','I will study.','Compare Nilisoma. The root stays the same.'],
 ['Nimeandika','Ni|me||andik|a','I have written.','Compare Wataandika. Both words refer to writing.'],
 ['Tunapenda','Tu|na||pend|a','We love or like.','Compare Ninakupenda. There is no object marker here.'],
 ['Anakupenda','A|na|ku|pend|a','He or she loves you.','Compare Ninakupenda. A- leaves gender unspecified.'],
 ['Wataandika','Wa|ta||andik|a','They will write.','Compare Wanasoma. Both start with the same subject marker.']
];
const gloss:Record<string,string>={Ni:'I',Tu:'we',Wa:'they',A:'he or she',na:'present',li:'past',ta:'future',me:'perfect',ku:'you',pend:'love',som:'read',andik:'write',a:'final vowel'};
const classes=[
 ['M–WA','1 / 2','M|tu m|zuri a|nasoma.','A good person is reading.','Wa|tu wa|zuri wa|nasoma.','Good people are reading.'],
 ['M–MI','3 / 4','M|ti m|refu u|meanguka.','A tall tree has fallen.','Mi|ti mi|refu i|meanguka.','Tall trees have fallen.'],
 ['JI–MA','5 / 6','Ji|cho kubwa li|naona.','A big eye sees.','Ma|cho ma|kubwa ya|naona.','Big eyes see.'],
 ['KI–VI','7 / 8','Ki|tabu ki|pya ki|mepotea.','A new book is missing.','Vi|tabu vi|pya vi|mepotea.','New books are missing.'],
 ['N–N','9 / 10','Nyumba nzuri i|meuzwa.','A nice house has been sold.','Nyumba nzuri zi|meuzwa.','Nice houses have been sold.'],
 ['U–N','11 / 10','U|kuta m|refu u|meanguka.','A tall wall has fallen.','Kuta ndefu zi|meanguka.','Tall walls have fallen.']
];
const comparisons=[
 ['Greeting','Habari yako?','How are you?','How’s it going?','Habari','A question about news works as a greeting.'],
 ['Letter','Ninaandika barua.','I am writing a letter.','I’m writing a letter.','Nina','The subject and present marker share a word.'],
 ['Reading','Ninasoma kitabu.','I am reading a book.','I’m reading a book.','kitabu','The object makes reading more likely than studying.'],
 ['Tomorrow','Tutaonana kesho.','We will see each other tomorrow.','See you tomorrow.','onana','The reciprocal form connects both people.'],
 ['Thanks','Asante sana.','Thank you very much.','Thanks a lot.','sana','The second word strengthens the thanks.'],
 ['Home','Karibu nyumbani.','Welcome home.','Come on in.','nyumbani','The informal version suits a visitor at the door.'],
 ['Request','Ninahitaji msaada.','I need assistance.','I need a hand.','msaada','English can express the request through an idiom.'],
 ['Play','Watoto wanacheza.','The children are playing.','The kids are playing.','wa','The plural subject is echoed in the verb.'],
 ['Work','Nimekamilisha kazi yangu.','I have completed my work.','I’m done with my work.','me','The completed action matters now.'],
 ['School','Elimu ni muhimu.','Education is important.','School matters.','Elimu','The casual wording narrows education to schooling.'],
 ['Mixed','Nitumie link leo.','Please send me the link today.','Send me the link today.','link','An English noun sits inside a Swahili request.']
];
function Panel({id,row}:{id:string;row:string[]}){
 const [name,a,b,c,d,e]=row;
 if(id==='grammar')return <><div className="pcm-row"><strong lang="sw">{name}</strong><Copy value={name}/></div>
 <div className="sw-parts">{a.split('|').map((v,i)=><div key={i}><small>{['Subject','Time / aspect','Object','Root','Ending'][i]}</small><b lang="sw">{v||'–'}</b>{gloss[v]||'none'}</div>)}</div>
 <strong>{b}</strong><p>{c}</p></>;
 if(id==='classes')return <><b>{name} · {a}</b><div className="sw-pair">{[b,d].map((s,i)=><div key={s}><small>{i?'Plural':'Singular'}</small>
 <p lang="sw">{s.split(' ').map(w=>{const [head,tail]=w.split('|');return <span key={w}>{tail?<><mark>{head}</mark>{tail}</>:head} </span>})}</p>
 {i?e:c}<Copy value={s.replaceAll('|','')}/></div>)}</div>
 <small>Read noun → adjective → verb. Highlights show selected agreement cues. Some forms stay the same or change sounds.</small></>;
 if(id==='compare'){
 const k=a.toLowerCase().indexOf(d.toLowerCase());
 return <><div className="pcm-trio">{['Kiswahili','English','Casual English'].map((label,i)=><div key={label}><small>{label} · {row[i+1].split(' ').length} words</small>
 <strong>{i===0?<span lang="sw">{a.slice(0,k)}<mark>{a.slice(k,k+d.length)}</mark>{a.slice(k+d.length)}</span>:row[i+1]}</strong><Copy value={row[i+1]}/></div>)}</div>{e}</>;
 }
 return <><div className="pcm-row"><b>{name}</b><Copy value={a}/></div><p className="pcm-quote" lang={d||'sw'}>{a}</p><p><i>{b}</i></p>{c}</>;
}
function Tabs({id,title,rows,intro}:{id:string;title:string;rows:string[][];intro:string}){
 const [active,set]=useState(0);
 const bar=useRef<HTMLDivElement>(null);
 return <section id={id}><h2>{title}</h2><p>{intro}</p>
 <div className="pcm-controls" role="tablist" ref={bar} aria-label={title}>{rows.map(([name],i)=>
 <button key={name} type="button" role="tab" id={id+'-tab-'+i} aria-selected={i===active} aria-controls={id+'-panel-'+i} tabIndex={i===active?0:-1} onClick={()=>set(i)} onKeyDown={e=>{
 const n=rows.length;
 const next=({Home:0,End:n-1,ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n} as Record<string,number>)[e.key];
 if(next!==undefined){e.preventDefault();set(next);bar.current?.querySelectorAll('button')[next].focus()}
 }}>{name}</button>)}</div>
 {rows.map((row,i)=><div key={row[0]} id={id+'-panel-'+i} className="pcm-panel" role="tabpanel" tabIndex={0} hidden={i!==active} aria-labelledby={id+'-tab-'+i}><Panel id={id} row={row}/></div>)}</section>
}
export function Writing(){return <Tabs id="examples" title="Kiswahili writing examples" rows={writing} intro="Choose a setting. These teaching scenes were drafted with AI and await speaker review. Copy leaves your document alone."/>}
export function Compare(){return <Tabs id="compare" title="Swahili vs English" rows={comparisons} intro="Compare one idea across registers. Counts use spaces, so contractions count once. The casual version sometimes trades precision for brevity."/>}
export function Grammar(){return <Tabs id="grammar" title="Inside a Swahili verb" rows={grammar} intro="Select a word. Read the parts from left to right, then change the subject or the time by choosing a related example. These are fixed teaching examples."/>}
export function Classes(){return <Tabs id="classes" title="Ngeli za Kiswahili · Noun classes" rows={classes} intro="These teaching labels group nouns by familiar prefixes. Agreement systems can name groups by their verb markers instead. Mtu and mti both start with m-, but their verbs start with a- and u- here."/>}
const places:[string,number,number,string][]=[
 ['Nairobi',36.82,-1.29,'Kenya · Compare a Sheng greeting among friends with the wording of a school circular.'],
 ['Mombasa',39.67,-4.05,'Kenya · Kimvita is associated with Mombasa. Ask which variety an interviewee prefers for a transcript.'],
 ['Kisumu',34.76,-.1,'Kenya · A market interview may move between languages. Identify the language of each quotation.'],
 ['Lamu',40.9,-2.27,'Kenya · Kiamu is associated with Lamu. Keep local wording in a recorded story.'],
 ['Dar es Salaam',39.28,-6.8,'Tanzania · A commuter might use daladala where an overseas reader needs an explanation.'],
 ['Zanzibar City',39.2,-6.16,'Tanzania · Kiunguja is associated with Unguja. Distinguish it from Kipemba on Pemba.'],
 ['Arusha',36.68,-3.37,'Tanzania · Compare a guide’s spoken directions with a written itinerary.'],
 ['Dodoma',35.75,-6.17,'Tanzania · Separate institutional wording from a journalist’s own summary.'],
 ['Mwanza',32.9,-2.52,'Tanzania · For a lake crossing, check the time convention with the speaker.'],
 ['Kampala',32.58,.35,'Uganda · A Kiswahili learner may repeat a classroom frame while practicing a new verb.'],
 ['Kigali',30.06,-1.94,'Rwanda · A multilingual notice may repeat one message in different languages.'],
 ['Bujumbura',29.36,-3.38,'Burundi · Ask which language an invoice was drafted in before comparing copies.'],
 ['Goma',29.22,-1.68,'DR Congo · Preserve a local Swahili expression and explain it separately for a wider audience.'],
 ['Bukavu',28.86,-2.5,'DR Congo · Distinguish a speaker’s words from an interpreter’s summary.'],
 ['Lubumbashi',27.48,-11.66,'DR Congo · A French technical term inside a Swahili interview may be the workplace term.'],
 ['Pemba, Mozambique',40.52,-12.97,'Mozambique · This coastal city is distinct from Tanzania’s Pemba Island. Check place names in cross-border reports.'],
 ['Juba',31.58,4.85,'South Sudan · Ask which participants used Kiswahili at a regional meeting. Location alone tells you little.']
];
export function Regions(){
 const [selected,choose]=useState(0);
 const [name,x,y,note]=places[selected];
 return <section id="regions"><h2>Swahili across East and Central Africa</h2>
 <p>Select a city for a reading exercise. These scenarios illustrate possible conversations. A city pin gives an approximate location and makes no claim about a distinct dialect, a resident’s identity or detector coverage.</p>
 <div className="pcm-map">
 <figure><svg viewBox="0 0 500 630" role="img" aria-label={'East and Central Africa with '+name+' marked'}>
 {areas.map((d,i)=><path key={i} d={d} fill="#aecfdf" stroke="white" strokeWidth="1.5"/>)}
 <g transform={'translate('+((x-11)*15)+' '+((14-y)*15)+')'}><circle r="15" fill="#262e80" stroke="white" strokeWidth="4"/><circle r="5" fill="#a5ffda"/></g>
 </svg><figcaption>{name}</figcaption></figure>
 <div><div className="pcm-controls" role="group" aria-label="City">{places.map(([n],i)=><button type="button" key={n} aria-pressed={selected===i} onClick={()=>choose(i)}>{n}</button>)}</div>
 <p role="status"><b>{name}</b> · {note}</p></div></div>
 <small>Approximate city locations over simplified QGIS country outlines. See <a href="#research">language sources</a>. Borders do not define speech communities.</small>
 <details><summary>Read all 17 city notes</summary>{places.map(([city,,,text])=><p key={city}><b>{city}</b> · {text}</p>)}</details>
 </section>
}
