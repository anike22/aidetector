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
 return <section id="dictionary"><div className="al-label">Isichazamazwi · Word finder</div><h2>isiZulu dictionary</h2>
 <p>Search in either language. Try “teacher” or “othisha”. Numbers after a plural show singular and plural noun classes where given. Each translation illustrates one use.</p>
 <div className="pcm-controls pcm-search">
 <label>isiZulu or English<input type="search" value={query} onChange={e=>search(e.target.value)} placeholder="Try uthisha or teacher"/></label>
 <label>Category<select value={category} onChange={e=>filter(e.target.value)}><option value="">All categories</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
 <button type="button" onClick={()=>{search('');filter('');pick('')}}>Reset</button></div>
 <div role="group" aria-label="First letter" className="pcm-controls pcm-alpha">{['',...alphabet].map(l=><button type="button" key={l} aria-pressed={letter===l} onClick={()=>pick(l)}>{l||'All'}</button>)}</div>
 <p role="status">{results.length?results.length+' of '+words.length+' expressions · Scroll inside the list to read more.':'No matching expressions. Reset the filters or try another spelling.'}</p>
 <div className="pcm-list" role="region" aria-label="Dictionary results" tabIndex={0} key={JSON.stringify([query,category,letter])}>{results.map(([term,meaning,sample,note,group,plural])=><div key={term}>
 <div className="pcm-row"><strong lang="zu">{term}</strong><Copy value={term}/></div><small>{group}</small><b>{meaning}</b>
 {plural&&<small>Plural · {plural}</small>}<p lang="zu">{sample}</p>{note}</div>)}</div>
 </section>
}

const writing=[
 ['Standard','Umhlangano wabazali uzoqala ngehora lesine ntambama ehholo lesikole.','The parents’ meeting will start at four in the afternoon in the school hall.','A circular follows a familiar sequence of event, time and venue. The school may supply all three.'],
 ['Conversation','Usufikile? Ngikulinde ngasesangweni.','Are you here yet? I’m waiting for you by the gate.','The speakers know which gate. A brief reply loses that shared context.'],
 ['Academic','Emindenini eyishumi esiyivakashele, eyisithupha isebenzisa amanzi emvula.','Of the ten households we visited, six use rainwater.','This invented field note uses agreement to link the count back to households. Verify real numbers against field notes.'],
 ['Essay','Ngesikhathi ngiqala ukuya esikoleni, ngangibala izinyathelo ukusuka ekhaya kuze kufike ebhulohweni.','When I started school I used to count my steps from home to the bridge.','A composition opens with a repeated childhood action. A personal voice can also be simulated.'],
 ['isiZulu + English','Uma usuqedile, chofoza lapho kubhalwe khona ukuthi “Submit”.','When you finish, click where it says “Submit”.','An English label makes a screen instruction easier to follow. It may recur across an entire class.'],
 ['Urban','NgiseJozini okwamanje. Sizohlangana erenki uma sengibuyile.','I’m in Jozini at the moment. We will meet at the taxi rank when I get back.','In this travel message, the borrowed term for rank and a local place name are clues to a journey, not an author.'],
 ['Informal','Hawu! Kanti usuhambile?','Oh! Have you left already?','The interjection signals surprise. Punctuation alone cannot recover the tone.'],
 ['News','Umasipala uthe umtapo wezincwadi uzovulwa ngoMsombuluko.','The municipality said the library would open on Monday.','A fictional news lead uses standard attribution. Check the actual statement before relying on a date.'],
 ['Business','Sicela niqinisekise inani lamabhokisi ngaphambi kokuba sithumele impahla.','Please confirm the number of boxes before we dispatch the goods.','A polite plural request can be reused in orders. Ask which text came from a template.'],
 ['Storytelling','Kwathi lapho kuvuleka umnyango, inja yagijima yaqonda esihlalweni esasingenamuntu.','When the door opened, the dog ran straight to an empty chair.','The sequence of actions builds suspense. A conventional opening can introduce an original tale.'],
 ['Izaga','Ugogo wasinika imbewu wathi, “Izandla ziyagezana.”','Grandmother gave us seeds and said, “Hands wash each other.”','A traditional proverb appears inside a new scene. Shared words do not settle the origin of the frame.'],
 ['Izisho','Sasilungiselele ukudlala kodwa icebo lethu lashaya amanzi.','We had prepared to play but our plan fell through.','The idiom signals failure. A word-for-word reading about striking water would miss the event.'],
 ['Izibongo','Wena ovuka kusemnyama, wena okhanyisa indlela yabanye!','You who rise before dawn, you who light the way for others!','An original praise-style line for a caregiver. Repeated address invites a listener to hear the parallel.'],
 ['Translation','Shiya umnyango uvulekile.','Leave the door open.','This fits a physical door. Check whether a source about negotiations calls for a figurative rendering instead.']
];
const clicks=[
 ['c · Dental','c','Dental','Place the tongue tip against the back of the upper front teeth. Release the front seal, as in a sound of disapproval.','cela','ask or request','icici','earring','ch · gc · nc'],
 ['q · Alveolar','q','Alveolar','Press the front of the tongue against the ridge behind the upper teeth. Draw it down to make a hollow pop.','qala','begin','iqanda','egg','qh · gq · nq'],
 ['x · Lateral','x','Lateral','Keep the front of the tongue in contact and release one side near the upper back teeth. Air enters at the side.','xoxa','talk or tell','ixoxo','frog','xh · gx · nx']
];
const grammar=[
 ['Ngiyakuthanda','Ngi|ya|ku|thand|a','I love you.','Switch to Ngiyakubona. The person addressed stays the same and the root changes.'],
 ['Ngiyafunda','Ngi|ya||fund|a','I am reading or learning.','An object can clarify the sense. Compare Ngifunda incwadi, “I am reading a book”.'],
 ['Siyafunda','Si|ya||fund|a','We are studying.','Compare Ngiyafunda. The subject now includes a group.'],
 ['Bayafunda','Ba|ya||fund|a','They are studying.','Compare Siyafunda. A different subject marker changes who studies.'],
 ['Ngiyabhala','Ngi|ya||bhal|a','I am writing.','Keep the same root and compare Siyabhala.'],
 ['Siyabhala','Si|ya||bhal|a','We are writing.','Compare Siyafunda. The subject stays constant.'],
 ['Ngiyasebenza','Ngi|ya||sebenz|a','I am working.','The longer root adds letters without adding a new subject.'],
 ['Ngiyakubona','Ngi|ya|ku|bon|a','I see you.','The object marker ku refers to one person here.'],
 ['Sizofunda','Si|zo||fund|a','We will learn.','Compare Siyafunda. The future marker changes the time reference.'],
 ['Ngiyabonga','Ngi|ya||bong|a','Thank you.','A conventional expression of thanks can appear in many unrelated letters.'],
 ['Ngiyakhuluma','Ngi|ya||khulum|a','I am speaking.','The root begins with kh. This is different from a click spelling.']
];
const gloss:Record<string,string>={Ngi:'I',Si:'we',Ba:'they',ya:'present disjoint',zo:'future',ku:'you',thand:'love',fund:'read, learn',bhal:'write',sebenz:'work',bon:'see',bong:'thank',khulum:'speak',a:'final vowel'};
const classes=[
 ['Umuntu','1 / 2','Umu|ntu o|mkhulu u|yafika.','A big person arrives.','Aba|ntu aba|khulu ba|yafika.','Big people arrive.'],
 ['Umfundi','1 / 2','Um|fundi o|mncane u|yafunda.','A young student is studying.','Aba|fundi aba|ncane ba|yafunda.','Young students are studying.'],
 ['Umuthi','3 / 4','Umu|thi o|mude u|yakhula.','A tall tree is growing.','Imi|thi e|mide i|yakhula.','Tall trees are growing.'],
 ['Izwi','5 / 6','I|zwi eli|hle li|yezwakala.','A beautiful voice can be heard.','Ama|zwi ama|hle a|yezwakala.','Beautiful voices can be heard.'],
 ['Isikole','7 / 8','Isi|kole esi|sha si|vuliwe.','A new school is open.','Izi|kole ezi|sha zi|vuliwe.','New schools are open.'],
 ['Isihlalo','7 / 8','Isi|hlalo esi|dala si|phukile.','An old chair is broken.','Izi|hlalo ezi|dala zi|phukile.','Old chairs are broken.'],
 ['Inja','9 / 10','In|ja e|ncane i|yagijima.','A small dog is running.','Izin|ja ezi|ncane zi|yagijima.','Small dogs are running.'],
 ['Incwadi','9 / 10','In|cwadi e|nkulu i|lahlekile.','A large book is missing.','Izin|cwadi ezi|nkulu zi|lahlekile.','Large books are missing.']
];
const comparisons=[
 ['One person','Sawubona.','Hello.','Hi there.','Sawubona','A greeting directed to one person.'],
 ['Group','Sanibonani.','Hello, everyone.','Hi all.','ni','English can make the audience explicit with a separate word.'],
 ['Thanks','Ngiyabonga.','Thank you.','Thanks.','bonga','The same act of thanks fits several English registers.'],
 ['Reading','Ngifunda incwadi.','I am reading a book.','I’m reading a book.','incwadi','Incwadi can also mean a letter. The setting decides.'],
 ['Writing','Ngibhala indaba.','I am writing a story.','I’m working on a story.','bhala','The first word includes the writer as subject.'],
 ['School','Siya esikoleni.','We are going to school.','We’re off to school.','esikoleni','The place form carries information English expresses with a preposition.'],
 ['Tomorrow','Sizobonana kusasa.','We will see each other tomorrow.','See you tomorrow.','bonana','The reciprocal form connects the participants.'],
 ['Work','Ngiyasebenza.','I am working.','I’m working.','sebenza','English uses an auxiliary alongside the verb.'],
 ['Request','Ngicela amanzi.','May I have some water?','Water, please.','cela','The request changes length with the level of formality.'],
 ['Mixed','Ngithumele i-email.','I sent an email.','I emailed.','i-email','One possible reading in a delivery confirmation. Context helps distinguish a report from a request.']
];
function ClickCard({row}:{row:string[]}){
 const [,letter,label,tip,first,one,second,two,variants]=row;
 const lateral=letter==='x';
 return <div className="zu-click">
 <figure><svg viewBox="0 0 220 172" role="img" aria-label={label+' click, highlighted release area seen from below the upper teeth'}>
 <path fill="#ffdfd5" stroke="#953e47" strokeWidth="3" d="M26 150V89Q26 12 110 12T194 89V150L166 150V89Q166 41 110 41T54 89V150Z"/>
 {[-1,1].map(side=><g key={side} transform={'translate(110 0) scale('+side+' 1)'}>{[[13,28],[37,33],[56,47],[67,69],[70,96],[70,124]].map(([x,y])=><rect key={y} x={x-10} y={y-11} width="20" height="23" rx="6" fill="#fff" stroke="#986458"/>)}</g>)}
 <path d="M65 151V98Q65 53 110 53T155 98V151" fill="#e7a196"/>
 <ellipse cx={lateral?161:110} cy={lateral?105:letter==='c'?40:60} rx={lateral?10:23} ry={lateral?24:10} fill="#116457" stroke="white" strokeWidth="3"/>
 </svg><figcaption>Upper teeth · release area in green</figcaption></figure>
 <div><b>{label} click</b><p>{tip}</p>{[[first,one],[second,two]].map(([word,meaning])=><div className="pcm-row" key={word}><span><strong lang="zu">{[...word].map((c,i)=>c===letter?<mark key={i}>{c}</mark>:c)}</strong> · {meaning}</span><Copy value={word}/></div>)}<small>Aspirated · voiced · nasal</small><b>{variants}</b></div></div>
}
function Panel({id,row}:{id:string;row:string[]}){
 const [name,a,b,c,d,e]=row;
 if(id==='clicks')return <ClickCard row={row}/>;
 if(id==='grammar')return <><div className="pcm-row"><strong lang="zu">{name}</strong><Copy value={name}/></div>
 <div className="zu-parts">{a.split('|').map((v,i)=><div key={i}><small>{['Subject','Marker','Object','Root','Ending'][i]}</small><b lang="zu">{v||'–'}</b>{gloss[v]||'none'}</div>)}</div>
 <strong>{b}</strong><p>{c}</p></>;
 if(id==='classes')return <><b>{name} · {a}</b><div className="zu-pair">{[b,d].map((s,i)=><div key={s}><small>{i?'Plural':'Singular'}</small>
 <p lang="zu">{s.split(' ').map(w=>{const [head,tail]=w.split('|');return <span key={w}>{tail?<><mark>{head}</mark>{tail}</>:head} </span>})}</p>
 {i?e:c}<Copy value={s.replaceAll('|','')}/></div>)}</div>
 <small>Read noun → adjective → verb. Highlights show selected agreement cues. Some forms stay the same or change sounds.</small></>;
 if(id==='compare'){
 const k=a.toLowerCase().indexOf(d.toLowerCase());
 return <><div className="pcm-trio">{['isiZulu','English','Casual English'].map((label,i)=><div key={label}><small>{label} · {row[i+1].split(' ').length} words</small>
 <strong>{i===0?<span lang="zu">{a.slice(0,k)}<mark>{a.slice(k,k+d.length)}</mark>{a.slice(k+d.length)}</span>:row[i+1]}</strong><Copy value={row[i+1]}/></div>)}</div>{e}</>;
 }
 return <><div className="pcm-row"><b>{name}</b><Copy value={a}/></div><p className="pcm-quote" lang={d||'zu-ZA'}>{a}</p><p><i>{b}</i></p>{c}</>;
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
export function Writing(){return <Tabs id="examples" title="isiZulu writing examples" rows={writing} intro="Choose a setting. These teaching scenes were drafted with AI and await speaker review. Copy leaves your document alone."/>}
export function Compare(){return <Tabs id="compare" title="Zulu vs English" rows={comparisons} intro="Compare one idea across registers. Counts use spaces, so contractions count once. The casual version sometimes trades precision for brevity."/>}
export function Grammar(){return <Tabs id="grammar" title="Inside a Zulu verb" rows={grammar} intro="Select a word. Read the parts from left to right, then change the subject or the time by choosing a related example. These are fixed teaching examples."/>}
export function Classes(){return <Tabs id="classes" title="Izigaba zamabizo · Zulu noun classes" rows={classes} intro="Pick a noun and compare its singular and plural sentences. The numbers identify class pairs. Highlights show selected spelling changes, including the start of the adjective and the verb."/>}
export function Clicks(){return <Tabs id="clicks" title="Explore Zulu click consonants" rows={clicks} intro="Choose a letter to compare where the tongue releases. The drawings are simplified views of the upper mouth. The checker reads written text and does not listen to pronunciation."/>}
const places:[string,number,number,string][]=[
 ['Durban',31.02,-29.86,'KwaZulu-Natal · Compare an isiZulu event notice with its English version. Which line tells people where to queue?'],
 ['Pietermaritzburg',30.38,-29.6,'KwaZulu-Natal · A teacher may give the whole class a first sentence. Review what each writer adds.'],
 ['Richards Bay',32.04,-28.78,'KwaZulu-Natal · A workplace instruction may keep a label exactly as it appears on a machine.'],
 ['Newcastle',29.93,-27.75,'KwaZulu-Natal · Keep the speaker’s own words when transcribing a family account.'],
 ['Johannesburg',28.05,-26.2,'Gauteng · A conversation about transport may include several languages in a single exchange.'],
 ['Soweto',27.86,-26.27,'Gauteng · Ask who a nickname refers to before interpreting a group message.'],
 ['Pretoria',28.19,-25.75,'Gauteng · Compare a public information sheet with the wording supplied by its translator.'],
 ['Mbombela',30.98,-25.47,'Mpumalanga · Ask which languages a reporter and interviewee chose. Geography alone cannot identify them.'],
 ['Bloemfontein',26.22,-29.12,'Free State · A campus group may translate minutes for readers who missed a meeting. Keep the versions separate.']
];
export function Regions(){
 const [selected,choose]=useState(0);
 const [name,x,y,note]=places[selected];
 return <section id="regions"><h2>isiZulu in multilingual South Africa</h2>
 <p>Select a city for a reading exercise. These scenarios illustrate possible conversations. A city pin gives an approximate location and makes no claim about a distinct dialect, a resident’s identity or detector coverage.</p>
 <div className="pcm-map">
 <figure><svg viewBox="0 0 500 450" role="img" aria-label={'South Africa with '+name+' marked'}>
 {areas.map((d,i)=><path key={i} d={d} fill="#aecfdf" stroke="white" fillRule="evenodd" strokeWidth="1.5"/>)}
 <g transform={'translate('+((x-16)*28)+' '+((-21-y)*31)+')'}><circle r="15" fill="#262e80" stroke="white" strokeWidth="4"/><circle r="5" fill="#a5ffda"/></g>
 </svg><figcaption>{name}</figcaption></figure>
 <div><div className="pcm-controls" role="group" aria-label="City">{places.map(([n],i)=><button type="button" key={n} aria-pressed={selected===i} onClick={()=>choose(i)}>{n}</button>)}</div>
 <p role="status"><b>{name}</b> · {note}</p></div></div>
 <small>Approximate city locations over simplified QGIS mainland outline. See <a href="#research">language sources</a>. Borders do not define speech communities.</small>
 <details><summary>Read all 9 city notes</summary>{places.map(([city,,,text])=><p key={city}><b>{city}</b> · {text}</p>)}</details>
 </section>
}
