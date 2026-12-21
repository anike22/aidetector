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
// Seven primary orders in each of the traditional teaching rows and the added v row.
const families=[
 ['ሀሁሂሃሄህሆ','h','ሀገር','country'],['ለሉሊላሌልሎ','l','ልጅ','child'],['ሐሑሒሓሔሕሖ','ḥ','ሐኪም','doctor'],
 ['መሙሚማሜምሞ','m','መምህር','teacher'],['ሠሡሢሣሤሥሦ','ś','ሥራ','work'],['ረሩሪራሬርሮ','r','ረጅም','long'],
 ['ሰሱሲሳሴስሶ','s','ሰላም','peace'],['ሸሹሺሻሼሽሾ','sh','ሻይ','tea'],['ቀቁቂቃቄቅቆ','q','ቀን','day'],
 ['በቡቢባቤብቦ','b','ቤት','house'],['ቨቩቪቫቬቭቮ','v','ቪዲዮ','video'],['ተቱቲታቴትቶ','t','ተማሪ','student'],
 ['ቸቹቺቻቼችቾ','ch','ችግር','problem'],['ኀኁኂኃኄኅኆ','ḫ','ኃይል','power'],['ነኑኒናኔንኖ','n','ነገ','tomorrow'],
 ['ኘኙኚኛኜኝኞ','ny','አማርኛ','Amharic'],['አኡኢኣኤእኦ','ʾ','አበባ','flower'],['ከኩኪካኬክኮ','k','ከተማ','city'],
 ['ኸኹኺኻኼኽኾ','kh','ሼኽ','sheikh'],['ወዉዊዋዌውዎ','w','ውሃ','water'],['ዐዑዒዓዔዕዖ','ʿ','ዓመት','year'],
 ['ዘዙዚዛዜዝዞ','z','ዛሬ','today'],['ዠዡዢዣዤዥዦ','zh','ጋራዥ','garage'],['የዩዪያዬይዮ','y','የት','where'],
 ['ደዱዲዳዴድዶ','d','ደብተር','notebook'],['ጀጁጂጃጄጅጆ','j','ጀልባ','boat'],['ገጉጊጋጌግጎ','g','ገበያ','market'],
 ['ጠጡጢጣጤጥጦ','ṭ','ጠረጴዛ','table'],['ጨጩጪጫጬጭጮ','chʼ','ጫማ','shoe'],['ጰጱጲጳጴጵጶ','pʼ','ጳጉሜ','short thirteenth month'],
 ['ጸጹጺጻጼጽጾ','tsʼ','ጽሑፍ','text'],['ፀፁፂፃፄፅፆ','ṣ','ፀሐይ','sun'],['ፈፉፊፋፌፍፎ','f','ፍቅር','love'],['ፐፑፒፓፔፕፖ','p','ፖስታ','mail']
];
const vowels=['ä','u','i','a','e','ə','o'];
function family(term:string){
 return families.find(([chars])=>chars.includes(term[0]))?.[0][0]||term[0];
}
function hex(c:string){return 'U+'+c.charCodeAt(0).toString(16).toUpperCase()}
export function Fidel(){
 const [active,choose]=useState('ሰ');
 const [filter,setFilter]=useState('');
 const [query,search]=useState('');
 const rows=families.filter(([chars])=>(!filter||filter===chars[0])&&chars.includes(query.trim()));
 const [chars,stem,word,meaning]=families.find(([s])=>s.includes(active))!;
 const order=chars.indexOf(active);
 const grid=useRef<HTMLDivElement>(null);
 return <section id="fidel"><div className="al-label">34 rows · 7 orders</div><h2>Explore the Amharic Fidel chart</h2>
 <p>Pick a letter to see its family. The teaching chart includes the ቨ series for v alongside 33 other rows. Our labels distinguish spellings. The sixth order can represent a consonant without an audible vowel. The first order of some throat sounds can sound like a.</p>
 <div className="pcm-search pcm-controls"><label>Find a character<input type="search" placeholder="ላ" value={query} onChange={e=>{const s=e.target.value;search(s);setFilter('');if(s.length===1&&families.some(([r])=>r.includes(s)))choose(s)}}/></label>
 <label>Family<select value={filter} onChange={e=>{setFilter(e.target.value);search('');if(e.target.value)choose(e.target.value)}}><option value="">All families</option>{families.map(([s])=><option key={s}>{s[0]}</option>)}</select></label>
 <button type="button" onClick={()=>{setFilter('');search('');choose('ሰ')}}>Reset</button></div>
 {rows.length?<div className="am-read" role="status"><b lang="am">{active}</b><div><strong>{stem+vowels[order]} · Order {order+1} · {hex(active)}</strong><br/>Family example · <span lang="am">{word}</span> ({meaning})</div><Copy value={active}/></div>:<p role="status">No row found. Enter one primary character or reset.</p>}
 <div className="am-chart" ref={grid} role="group" aria-label="Fidel families. Use arrow keys to move">
 <div aria-hidden="true">{vowels.map((v,i)=><span key={v}>{i+1} · {v}</span>)}</div>
 {rows.map(([s],r)=><div key={s} className={chars===s?'am-current':''}>{[...s].map((c,i)=>
 <button key={c} type="button" lang="am" aria-label={c+' · '+(i+1)} aria-pressed={active===c} tabIndex={active===c?0:-1}
 onClick={()=>choose(c)} onKeyDown={e=>{
 const at=r*7+i;
 const k=({ArrowRight:at+1,ArrowLeft:at-1,ArrowUp:at-7,ArrowDown:at+7,Home:r*7,End:r*7+6} as Record<string,number>)[e.key];
 if(k!==undefined){e.preventDefault();const b=grid.current?.querySelectorAll('button')[k];if(b){choose(b.textContent!);b.focus()}}
 }}>{c}</button>)}</div>)}</div>
 <details><summary>Read all families as text and see exceptions</summary>
 <p>Read each row from order one through seven. The labels use ä, u, i, a, e, ə and o. The signs ʾ and ʿ distinguish two vowel-bearing rows. Diacritics distinguish historical spellings even when sounds coincide. These are chart labels, not a pronunciation key for running text. Additional forms such as ቋ in <span lang="am">ቋንቋ</span> and ሷ in <span lang="am">እሷ</span> fall outside these columns.</p>
 {families.map(([s,b,w,m])=><p key={s}>{[...s].map((c,i)=><span key={c}><span lang="am">{c}</span> {b+vowels[i]} · </span>)}<b lang="am">{w}</b> ({m})</p>)}</details></section>
}
const alphabet=[...new Set(words.map(w=>family(w[0])))];
export function Dictionary(){
 const [query,search]=useState('');
 const [category,filter]=useState('');
 const [letter,pick]=useState('');
 const results=words.filter(([term,meaning,,,group,roman,plural])=>(!category||group===category)&&(!letter||family(term)===letter)&&(term+' '+meaning+' '+roman+' '+(plural||'')).toLowerCase().includes(query.trim().toLowerCase()));
 return <section id="dictionary"><div className="al-label">መዝገበ ቃላት · Word finder</div><h2>Amharic dictionary</h2>
 <p>Search the script, a Latin spelling or an English meaning. The buttons group entries by the family of their first character. Latin spellings are informal reading aids. Each example illustrates one use.</p>
 <div className="pcm-controls pcm-search">
 <label>Amharic or English<input type="search" value={query} onChange={e=>search(e.target.value)} placeholder="Try መምህር, memhir or teacher"/></label>
 <label>Category<select value={category} onChange={e=>filter(e.target.value)}><option value="">All categories</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
 <button type="button" onClick={()=>{search('');filter('');pick('')}}>Reset</button></div>
 <div role="group" aria-label="First Fidel family" className="pcm-controls pcm-alpha">{['',...alphabet].map(l=><button type="button" key={l} aria-pressed={letter===l} onClick={()=>pick(l)}>{l||'All'}</button>)}</div>
 <p role="status">{results.length?results.length+' of '+words.length+' expressions · Scroll inside the list to read more.':'No matching expressions. Reset the filters or try another spelling.'}</p>
 <div className="pcm-list" role="region" aria-label="Dictionary results" tabIndex={0} key={JSON.stringify([query,category,letter])}>{results.map(([term,meaning,sample,note,group,roman,plural])=><div key={term}>
 <div className="pcm-row"><strong lang="am">{term}</strong><Copy value={term}/></div><small>{group} · <i lang="am-Latn">{roman}</i></small><b>{meaning}</b>
 {plural&&<small>Plural · {plural}</small>}<p lang="am">{sample}</p>{note}</div>)}</div>
 </section>
}

const writing=[
 ['Standard','የንባብ ክበቡ በየሳምንቱ ዓርብ በቤተ መጻሕፍቱ ይገናኛል።','The reading club meets at the library every Friday.','A notice uses a predictable schedule. Many writers could independently produce this wording.'],
 ['Conversation','ደረስክ? ከበሩ አጠገብ ነኝ።','Are you here? I’m by the door.','Friends know which door. The short exchange cannot supply that missing context.'],
 ['Academic','ከተጠየቁት ሃያ ተማሪዎች ውስጥ አሥሩ በእግራቸው ወደ ትምህርት ቤት ይሄዳሉ።','Ten of the twenty students surveyed walk to school.','This fictional survey follows a reporting pattern. Check the records behind a real claim.'],
 ['Essay','የልጅነቴን መንደር ሳስብ በቅድሚያ የማስታውሰው የዳቦ ሽታ ነው።','When I think of my childhood neighbourhood, the first thing I remember is the smell of bread.','A sensory detail opens a composition. A vivid image alone cannot establish personal experience.'],
 ['Romanized','Selam, nege enigenagn?','Hi, shall we meet tomorrow?','An informal spelling of ሰላም፣ ነገ እንገናኝ? Latin letters remove the Ethiopic script cue.','am-Latn'],
 ['Mixed','ፋይሉን ለማስቀመጥ “Save” የሚለውን ይጫኑ።','To save the file, press “Save”.','The English label comes from an interface and may be shared by every instruction sheet.'],
 ['Informal','እሺ! አሁን ነው ያየሁት','Okay! I just saw it.','The emoji and reply refer to an earlier message. This fragment gives little context.'],
 ['News','ድልድዩ ነገ ለእግረኞች እንደሚከፈት የከተማው አስተዳደር አስታወቀ።','The city administration announced that the bridge would open to pedestrians tomorrow.','A fictional lead ends with attribution. Similar syntax can reflect a newsroom convention.'],
 ['Business','እባክዎ ዕቃው ከመላኩ በፊት አድራሻዎን ያረጋግጡ።','Please confirm your address before the item is sent.','A courteous request may be a reusable template. Ask which lines the sender supplied.'],
 ['Story','ሳጥኑን ስከፍት የድሮ ቁልፍ አገኘሁ። የሚከፍተው በር ግን የት ነው?','I opened the box and found an old key. But where is the door it opens?','A question shifts the pace of a story. Sentence length alone misses the reason.'],
 ['Proverb','አያቴ “ድር ቢያብር አንበሳ ያስር” አሉና ገመዱን አቀበሉኝ።','My grandparent said, “United webs can bind a lion,” and handed me the rope.','This scene borrows a traditional proverb. Separate the saying from the new frame.'],
 ['Translation','በሩን ክፍት ይተዉት።','Leave the door open.','A literal door in a classroom makes sense. If the English source concerns negotiation, check for a figurative meaning.']
];
const punctuation=[
 ['፡','Wordspace','ሰላም፡ለሁሉም','Peace to everyone','A visible traditional word divider. The checker counts ordinary whitespace, so a string joined only by this sign can count as one unit.'],
 ['።','Full stop','ልጁ ተኛ።','The child slept.','Ends a statement. Compare the two stacked pairs of dots with a Latin period.'],
 ['፣','Comma','ሻይ፣ ቡናና ውሃ','Tea, coffee and water','Separates items. Compare this short pause with the end of a sentence.'],
 ['፤','Semicolon','ዝናብ ዘነበ፤ መንገዱ ጨቀየ።','It rained and the road became muddy.','Closely related clauses can share one sentence.'],
 ['፥','Colon','ምዕራፍ ፩፥ መግቢያ','Chapter one, introduction','Separates a heading from an explanation in this example. Publishing styles differ.'],
 ['፦','Preface colon','እነዚህን አምጡ፦ ወረቀትና እስክርቢቶ።','Bring the following items, paper and a pen.','Introduces what follows. Keep the tail of the sign when copying a list.'],
 ['፧','Question mark','ማን መጣ፧','Who came?','A traditional question ending. A Latin question mark is also common in digital text.'],
 ['፨','Paragraph separator','ዝናቡ ቆመ። ፨ ነጋ።','The rain stopped. Day broke.','A visible division between units of text. Modern documents often use a paragraph break instead.']
];
const grammar=[
 ['ቤት','ቤት','house','Start with the noun. Compare its final character with ቤቴ below.'],
 ['ቤቶች','ቶች','houses','Adding the plural ending -och changes how the final t is written. Two added characters do not correspond to two independent words.'],
 ['ቤቴ','ቴ','my house','The first-person possessive ending is expressed with the t in the final sign.'],
 ['ቤቱ','ቱ','the house or his house','A definite form and a possessive reading can look alike. Check the owner in the preceding sentence.'],
 ['መጽሐፍ','ጽሐፍ','book','Compare the consonants in the writing family with ጻፈ, “he wrote”. Root consonants need not sit together as a separate word.'],
 ['መጻሕፍት','ጻሕፍት','books','This learned plural changes the internal pattern. Compare the common regular plural መጽሐፎች.'],
 ['ትምህርት','ምህር','education','The consonants m, h and r recur in መምህር, “teacher”. The highlight is a reading cue.'],
 ['ትምህርት ቤት','ቤት','school','Two space-separated words form a familiar expression. Translating each in isolation misses the institution.'],
 ['ተማሪ','ተ','student','Compare ተማረ, “he learned”. The pattern changes a related form into a person noun.'],
 ['ተማሪዎች','ዎች','students','The plural after a vowel looks different from the ending in ቤቶች.'],
 ['ጻፈች','ች','she wrote','Compare ጻፈ, “he wrote”. The verb changes with its third-person singular subject.'],
 ['አልጻፈም','አል','he did not write','Compare ጻፈ. The initial negative marker works with the final ም. Read both ends.']
];
const comparisons=[
 ['Greeting','ሰላም','Selam','Hello','ሰ','Salam can appear in messages. Peace is another reading of the original word.'],
 ['Thanks','አመሰግናለሁ','Ameseginalehu','Thank you','አ','Ameseginalew is one informal spelling. The full form fits a polite reply.'],
 ['Question','እንዴት ነህ?','Endet neh?','How are you?','ነህ','This addresses one familiar male listener. Compare ነሽ for a female listener and ነዎት for respectful address.'],
 ['Book','መጽሐፍ',"Mets’haf",'Book','ጽ','You might see metshaf typed without an apostrophe. The Latin sequence can be ambiguous.'],
 ['Education','ትምህርት','Timhirt','Education','ት','Timhrt is a compact spelling. In class, “lesson” may be the intended meaning.'],
 ['Love','ፍቅር','Fikir','Love','ቅ','Fikr is another spelling. A name and a common noun may look alike.'],
 ['Water','ውሃ','Wuha','Water','ው','Wuha and weha illustrate different ways of representing an unstressed vowel.'],
 ['Country','ኢትዮጵያ','Ityopʼya','Ethiopia','ጵ','The conventional English name differs from a letter-oriented rendering.'],
 ['City','አዲስ አበባ','Adis Abeba','Addis Ababa','አበባ','The conventional place name is more useful than the literal meaning “new flower”.'],
 ['Mixed','Link ላክልኝ።','Link lakilign.','Send me the link.','ላክ','The English noun stays in both versions. The request is addressed to one familiar male reader.']
];
function Panel({id,row}:{id:string;row:string[]}){
 const [name,a,b,c,d,e]=row;
 if(id==='compare'){
 const k=a.indexOf(d);
 return <><div className="pcm-trio">{['Amharic','Romanized','English'].map((label,i)=><div key={label}><small>{label}</small>
 <strong lang={['am','am-Latn','en'][i]}>{i===0?<>{a.slice(0,k)}<mark>{d}</mark>{a.slice(k+d.length)}</>:row[i+1]}</strong><Copy value={row[i+1]}/></div>)}</div>{e}</>;
 }
 if(id==='grammar'){
 const k=name.indexOf(a);
 return <><div className="pcm-row"><strong className="pcm-quote" lang="am">{name.slice(0,k)}<mark>{a}</mark>{name.slice(k+a.length)}</strong><Copy value={name}/></div><b>{b}</b><p>{c}</p></>
 }
 if(id==='punctuation')return <><div className="pcm-row"><b><span lang="am" className="am-mark">{name}</span> {hex(name)} · Ethiopic {a.toLowerCase()}</b><Copy value={name}/></div><p className="pcm-quote" lang="am">{b}</p><i>{c}</i><p>{d}</p></>;
 return <><div className="pcm-row"><b>{name}</b><Copy value={a}/></div><p className="pcm-quote" lang={d||'am'}>{a}</p><p><i>{b}</i></p>{c}</>;
}
function Tabs({id,title,rows,intro}:{id:string;title:string;rows:string[][];intro:string}){
 const [active,set]=useState(0);
 const bar=useRef<HTMLDivElement>(null);
 return <section id={id}><h2>{title}</h2><p>{intro}</p>
 <div className="pcm-controls" role="tablist" ref={bar} aria-label={title}>{rows.map(([name],i)=>
 <button key={name} type="button" role="tab" lang={id==="grammar"||id==="punctuation"?"am":"en"} id={id+'-tab-'+i} aria-selected={i===active} aria-controls={id+'-panel-'+i} tabIndex={i===active?0:-1} onClick={()=>set(i)} onKeyDown={e=>{
 const n=rows.length;
 const next=({Home:0,End:n-1,ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n} as Record<string,number>)[e.key];
 if(next!==undefined){e.preventDefault();set(next);bar.current?.querySelectorAll('button')[next].focus()}
 }}>{name}</button>)}</div>
 {rows.map((row,i)=><div key={row[0]} id={id+'-panel-'+i} className="pcm-panel" role="tabpanel" tabIndex={0} hidden={i!==active} aria-labelledby={id+'-tab-'+i}><Panel id={id} row={row}/></div>)}</section>
}
export function Writing(){return <Tabs id="examples" title="Amharic writing examples" rows={writing} intro="Choose a setting to compare the original wording with its meaning. These AI-drafted exercises await fluent review. Copy leaves your document unchanged."/>}
export function Compare(){return <Tabs id="compare" title="Amharic, Romanized Amharic and English" rows={comparisons} intro="Compare the script, an illustrative spelling in Latin letters and the intended meaning. The highlight identifies a detail to compare. These are fixed examples."/>}
export function Grammar(){return <Tabs id="grammar" title="How Amharic words change" rows={grammar} intro="Choose a form to see how number, ownership or agreement changes the spelling. The highlights show where to look, without separating letters in your text."/>}
export function Punctuation(){return <Tabs id="punctuation" title="Ethiopic punctuation guide" rows={punctuation} intro="Select a sign to see its Unicode value and read it in context. Copy takes the single sign. Printed editions and everyday messages may use different conventions."/>}
const places:[string,number,number,string][]=[
 ['Addis Ababa',38.76,9.03,'Compare the Amharic and English lines of a public notice. Which terms are names rather than translations?'],
 ['Bahir Dar',37.39,11.59,'A student reporting on Lake Tana might quote a guide. Keep the quotation separate from the student’s explanation.'],
 ['Gondar',37.47,12.61,'In a museum note, distinguish a historical text in Geʽez from a modern Amharic description of it.'],
 ['Dessie',39.63,11.13,'For an interview transcript, ask the speaker which spelling of a place name to publish.'],
 ['Debre Markos',37.72,10.34,'A class may receive the same opening line for a story. Look for the choices made after that line.'],
 ['Debre Birhan',39.53,9.68,'Compare the date in an invitation with its translated version. Check which calendar the writer used.'],
 ['Dire Dawa',41.87,9.6,'A multilingual travel notice may repeat a destination in more than one script. Check each line independently.'],
 ['Hawassa',38.48,7.05,'For a market report, distinguish the language used by a seller from the one chosen by the reporter.']
];
export function Regions(){
 const [selected,choose]=useState(0);
 const [name,x,y,note]=places[selected];
 return <section id="regions"><h2>Reading Amharic across Ethiopia</h2>
 <p>Select a city for a reading exercise. These scenarios illustrate possible conversations. A city pin gives an approximate location and makes no claim about a distinct dialect, a resident’s identity or detector coverage.</p>
 <div className="pcm-map">
 <figure><svg viewBox="0 0 500 410" role="img" aria-label={'Ethiopia with '+name+' marked'}>
 {areas.map((d,i)=><path key={i} d={d} fill="#aecfdf" stroke="white" strokeWidth="1.5"/>)}
 <g transform={'translate('+((x-32)*30)+' '+((16-y)*30)+')'}><circle r="15" fill="#262e80" stroke="white" strokeWidth="4"/><circle r="5" fill="#a5ffda"/></g>
 </svg><figcaption>{name}</figcaption></figure>
 <div><div className="pcm-controls" role="group" aria-label="City">{places.map(([n],i)=><button type="button" key={n} aria-pressed={selected===i} onClick={()=>choose(i)}>{n}</button>)}</div>
 <p role="status"><b>{name}</b> · {note}</p></div></div>
 <small>Approximate city locations over simplified QGIS country outline. See <a href="#research">language sources</a>. Borders do not define speech communities.</small>
 <details><summary>Read all 8 city notes</summary>{places.map(([city,,,text])=><p key={city}><b>{city}</b> · {text}</p>)}</details>
 </section>
}
