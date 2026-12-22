import {useRef,useState} from 'react';
import {words} from './words';


function Copy({value}:{value:string}){
 const [msg,set]=useState('');
 return <span className="pcm-copy"><button type="button" aria-label={'Copy '+value} onClick={async()=>{
 try{await navigator.clipboard.writeText(value);set('Copied');window.setTimeout(()=>set(''),1400)}
 catch{set('Select the text to copy it.')}
 }}>Copy</button><small role="status">{msg}</small></span>
}
const categories=[...new Set(words.map(w=>w[4]))].sort();
const alphabet=[...new Set(words.map(w=>w[0][0].toUpperCase()))].sort();
export function Dictionary(){
 const [query,search]=useState('');
 const [category,filter]=useState('');
 const [letter,pick]=useState('');
 const fold=(s:string)=>s.toLowerCase().replaceAll("’","\u0027");
 const results=words.filter(([term,meaning,,,group,plural])=>(!category||group===category)&&term.toUpperCase().startsWith(letter)&&fold(term+' '+meaning+' '+(plural||'')).includes(fold(query.trim())));
 return <section id="dictionary"><div className="al-label">Enkuluze · Word finder</div><h2>Luganda dictionary</h2>
 <p>Search in either language. Try “teacher” or “omusomesa”. Some nouns include plurals and conventional class numbers. English examples give one possible reading.</p>
 <div className="pcm-controls pcm-search">
 <label>Luganda or English<input type="search" value={query} onChange={e=>search(e.target.value)} placeholder="Try omusomesa or teacher"/></label>
 <label>Category<select value={category} onChange={e=>filter(e.target.value)}><option value="">All categories</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
 <button type="button" onClick={()=>{search('');filter('');pick('')}}>Reset</button></div>
 <div role="group" aria-label="First letter" className="pcm-controls pcm-alpha">{['',...alphabet].map(l=><button type="button" key={l} aria-pressed={letter===l} onClick={()=>pick(l)}>{l||'All'}</button>)}</div>
 <p role="status">{results.length?results.length+' of '+words.length+' expressions · Scroll inside the list to read more.':'No matching expressions. Reset the filters or try another spelling.'}</p>
 <div className="pcm-list" role="region" aria-label="Dictionary results" tabIndex={0} key={JSON.stringify([query,category,letter])}>{results.map(([term,meaning,sample,note,group,plural])=><div key={term}>
 <div className="pcm-row"><strong lang="lg">{term}</strong><Copy value={term}/></div><small>{group}</small><b>{meaning}</b>
 {plural&&<small>Notes · {plural}</small>}<p lang="lg">{sample}</p>{note}</div>)}</div>
 </section>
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


const parse=(s:string)=>s.split('\n').map(r=>r.split('|'));
const pairs=parse(`1/2 · Child|*Omw*ana|*Ab*aana|*a*soma|*ba*soma|The child reads.|The children read.|Keep the long vowel in abaana.
1/2 · Teacher|*Omu*somesa|*Aba*somesa|*a*yimba|*ba*yimba|The teacher sings.|The teachers sing.|The action stays the same.
1/2 · Learner|*Omu*yizi|*Aba*yizi|*a*wandiika|*ba*wandiika|The learner writes.|The learners write.|Keep ii in both versions.
3/4 · Tree|*Omu*ti|*Emi*ti|*gu*gudde|*gi*gudde|The tree fell.|The trees fell.|Compare the different agreement after omuntu.
5/6 · School|*Ess*omero|*Amas*omero|*li*ggule|*ga*ggule|The school is open.|The schools are open.|Watch ss become s.
5/6 · Egg|*Egg*i|*Amag*i|*li*menyese|*ga*menyese|The egg broke.|The eggs broke.|Counting changes the spelling of egg.
7/8 · Book|*Eki*tabo|*Ebi*tabo|*ki*gudde|*bi*gudde|The book fell.|The books fell.|The matching pieces recur.
7/8 · Cup|*Eki*kopo|*Ebi*kopo|*ki*menyese|*bi*menyese|The cup broke.|The cups broke.|Compare this with egg.
9/10 · Car|*Emmotoka*|*Emmotoka*|*e*tuuse|*zi*tuuse|The car arrived.|The cars arrived.|Only the verb tells you the number.
12/14 · Infant|*Aka*ana|*Obw*ana|*ka*kaaba|*bu*kaaba|The infant cries.|The infants cry.|These forms can add a sense of smallness.`);
const forms=parse(`Nsoma|N som a|I read|okusoma|The initial nasal marks the speaker here.
Tusoma|Tu som a|We read|okusoma|Tu brings others into the subject.
Basoma|Ba som a|They read|okusoma|Ba can refer back to abayizi.
Tusomesa|Tu som es a|We teach|okusomesa|Compare reading with helping someone learn.
Nkusomesa|N ku som es a|I teach you|okusomesa|Ku identifies one addressee.
Tukusomesa|Tu ku som es a|We teach you|okusomesa|Only the speaker group changes.
Tulikola|Tu li kol a|We will work|okukola|Li points ahead in time.
Tulikisoma|Tu li ki som a|We will read it|okusoma|Ki can pick up ekitabo.
Tulibisoma|Tu li bi som a|We will read them|okusoma|Bi can pick up ebitabo.
Bawandiika|Ba wandiik a|They write|okuwandiika|The stem keeps both i letters.`);
const tone=parse(`i · pull|okus*i*ka|to pull|short|Sika omuguwa. Pull the rope.
ii · fry|okus*ii*ka|to fry|long|Siika amagi. Fry the eggs.
a · read|okusom*a*|to read|short|Soma wano. Read here.
aa · hours|ess*aa*wa|hour|long|Essaawa bbiri. Two hours.
e · book|*e*kitabo|book|short|Ekitabo kino. This book.
ee · table|emm*ee*za|table|long|Ku mmeeza. On the table.
o · study|okus*o*ma|to study|short|Ayagala okusoma. She wants to study.
oo · bananas|amat*oo*ke|cooking bananas|long|Afumba amatooke. He cooks bananas.
u · person|om*u*ntu|person|long|Omuntu omu. One person. Listen for predictable length before nt despite the single letter.
uu · question|okub*uu*za|to ask|long|Buuza omusomesa. Ask the teacher.
u · do|ok*u*kola|to work|short|Tulina okukola. We must work.
ii · writing|okuwand*ii*ka|to write|long|Wandiika erinnya. Write the name.`);
const related=parse(`Book|e*ki*tabo|i*gi*tabo|Book|Compare the initial vowel and the next consonant.
Books|e*bi*tabo|i*bi*tabo|Books|Bi is visible in both plurals.
Person|omuntu|umuntu|Person|The opening vowel differs.
People|abantu|abantu|People|The same spelling cannot identify a language.
Child|omwana|umwana|Child|Keep the spelling used by the source.
Children|abaana|abana|Children|Notice the second a after b in Luganda.
Water|amazzi|amazi|Water|Do not transfer the double z.
House|ennyumba|inzu|House|A shared meaning can have quite different spellings.
School|essomero|ishuri|School|Compare the word on each notice.
Teacher|omusomesa|umwarimu|Teacher|Translate the role in context.
Tree|omuti|igiti|Tree|Compare the beginnings with the book pair.
Milk|amata|amata|Milk|Identical letters give little evidence about surrounding text.
Name|erinnya|izina|Name|Check which field the label describes.
Road|ekkubo|umuhanda|Road|A path and a major road can need different terms.
Day|olunaku|umunsi|Day|Dates need a separate check.`);
const compare=parse(`School|Essomero|School|Shule
Teacher|Omusomesa|Teacher|Mwalimu
Learner|Omuyizi|Student|Mwanafunzi
Book|Ekitabo|Book|Kitabu
Books|Ebitabo|Books|Vitabu
Question|Ekibuuzo|Question|Swali
Thanks|Weebale nnyo.|Thank you very much.|Asante sana.
Come|Jjangu wano.|Come here.|Njoo hapa.
Read|Soma ekitabo.|Read the book.|Soma kitabu.
Water|Nywa amazzi.|Drink water.|Kunywa maji.
Welcome|Tukwanirizza.|We welcome you.|Tunakukaribisha.
Tomorrow|Tujja kujja enkya.|We will come tomorrow.|Tutakuja kesho.
Children|Abaana bazannya.|The children play.|Watoto wanacheza.
Market|Agenda ku katale.|She goes to the market.|Anaenda sokoni.
Home|Ndi waka.|I am home.|Niko nyumbani.`);
const examples=parse(`Note|Leeta ekitabo kyo enkya.|Bring your book tomorrow.|Who owns the book? The short word after it matters.
Radio|Muwulirize amawulire ku ssaawa emu ey’akawungeezi.|Listen to the news at seven in the evening.|Check the clock convention with the producer.
Diary|Jjo nnagenda ku katale ne maama.|Yesterday I went to market with mother.|The past verb helps resolve jjo.
School|Abayizi basome olupapula olwokusatu.|Students should read page three.|Keep the page reference with the edition.
Market|Nneetaaga amagi mukaaga.|I need six eggs.|Compare the singular label in the dictionary.
Directions|Kwata ekkubo eridda ku ddwaliro.|Take the road to the hospital.|The destination is essential to the instruction.
Invitation|Tukuyita ku mbaga yaffe.|We invite you to our celebration.|Ask which celebration before adding details.
Interview|Yagamba nti, “Nnasoma wano.”|She said, “I studied here.”|Keep the speaker’s first person.
Weather|Enkuba etonnya mu Kampala.|It is raining in Kampala.|This is an invented weather example.
English mix|Nyiga ku “Save” okutereka ekiwandiiko.|Press Save to store the document.|The button label is quoted.
Swahili mix|Yatugamba nti “Karibuni.”|He said “Welcome” to us.|Keep the greeting as heard.
Family|Jjajja, twatuuse bulungi.|Grandparent, we arrived safely.|The comma shows direct address.
Library|Ebitabo biri ku mmeeza.|The books are on the table.|Compare the number of books and tables.
Recipe|Siika amagi mu butto.|Fry the eggs in oil.|The long vowel selects a kitchen action.
Research|Twabuuza abantu kkumi.|We asked ten people.|The sentence gives a count, without identifying participants.`);
const doubles=parse(`bb|oku*bb*a|steal|Okubba kibi.|Stealing is wrong.|Compare okuba, to be.
dd · care|e*dd*waliro|hospital|Eddwaliro liri kumpi.|The hospital is nearby.|Look for dd before w.
gg · food|e*gg*i|egg|Eggi limenyese.|The egg has broken.|Compare amagi, eggs.
kk · travel|e*kk*ubo|path|Ekkubo liwanvu.|The path is long.|Compare amakubo, paths.
mm · meals|e*mm*ere|food|Emmere ewooma.|The food tastes good.|Hold the nasal a little longer.
nn · days|e*nn*aku|days or sorrow|Ennaku ssatu.|Three days.|Here the number clarifies the sense.
ss · school|e*ss*omero|school|Essomero liggule.|The school is open.|Compare omusomesa, teacher, with single s.
tt|e*tt*ooke|banana|Ettooke ligudde.|A banana has fallen.|Compare amatooke, where the t is single.
jj|*Jj*ajja|grandparent|Jjajja azze.|Grandparent has come.|Look both at the start and in the middle.
zz|ama*zz*i|water|Amazzi gayonjo.|The water is clean.|Read the whole word before counting its vowels.
gg · door|olu*gg*i|door|Oluggi luggule.|The door is open.|The description contains another gg.
dd · return|oku*dd*a|return|Alina okudda leero.|He must come back today.|The two d letters share one closure.
mm · table|e*mm*eeza|table|Emmeeza eri wano.|The table is here.|Notice both mm and ee.
ss · call|e*ss*imu|phone|Essimu evuga.|The phone is ringing.|Compare the first syllables with essomero.
kk · pen|e*kk*alaamu|pen|Ekkalaamu ebula.|The pen is missing.|Keep the kk and the later aa.`);
const proverbs=parse(`Together|Agali awamu ge galuma ennyama.|Teeth together bite meat.|Discuss how neighbours share a task.
Wisdom|Amagezi muliro, bwe gukuggwaako ogunona wa munno.|Wisdom is fire that a neighbour can rekindle.|A skilled writer can still ask for advice.
Patience|Mpola mpola ye atuusa omusajja ku mwezi.|Little by little a person reaches the moon.|Which small step makes a difficult goal possible?
Journey|Atambula alaba.|A traveller sees.|Experience away from home can change a view.
Listening|Amatu tegakaddiwa.|Ears do not age.|An older listener can still learn.
Welcome|Tukwanirizza n’essanyu.|We welcome you with joy.|A greeting for a guest, an expression rather than a proverb.
Morning|Wasuze otya?|How did you spend the night?|Use this as a morning greeting.
Effort|Gyebale ko.|An acknowledgement of effort.|Greet a person at work.
Gratitude|Weebale emirimu.|Thank you for the work.|Recognise a contribution.
Farewell|Weeraba bulungi.|Stay well.|An expression for parting.`);
const marked=(s:string)=>s.split('*').map((part,i)=>i%2?<mark key={i}>{part}</mark>:part);
const clean=(s:string)=>s.replaceAll('*','');
function Panel({id,row}:{id:string;row:string[]}){
 const [index,set]=useState(0);
 const [name,a,b,c,d,,,g]=row;
 if(id==='classes'||id==='agreement'){
 const short=id==='classes';
 const phrase=(i:number)=>row[1+i]+(short?'':' '+row[3+i]+'.');
 return <><div className="pcm-controls">{['Singular','Plural'].map((v,i)=><button key={v} type="button" aria-pressed={index===i} onClick={()=>set(i)}>{v}</button>)}</div>
 <div aria-live="polite"><div className="pcm-row"><p className="lg-big" lang="lg">{marked(phrase(index))}</p><Copy value={clean(phrase(index))}/></div>{short?row[index+5].split(' ')[1]:row[index+5]}</div>
 <div className="lg-grid">{[0,1].map(i=><div key={i}><small>Class {name.split(' ')[0].split('/')[i]} · {i?'plural':'singular'}</small><p lang="lg">{marked(phrase(i))}</p></div>)}</div><p>{g}</p></>
 }
 if(id==='double')return <><div className="pcm-row"><b lang="lg" className="lg-big">{marked(a)}</b><Copy value={clean(a)}/></div><p>{b}</p><div className="pcm-row"><p lang="lg">{c}</p><Copy value={c}/></div><p>{d}</p><p>{row[5]}</p></>;
 if(id==='tone'){
 const lines:Record<string,string>={low:'M20 58H190',high:'M20 20H190',falling:'M20 20Q95 20 190 58',rising:'M20 58Q105 58 190 20',short:'M20 39H95',long:'M20 39H190'};
 return <><div className="pcm-row"><b lang="lg" className="lg-big">{marked(a)}</b><Copy value={clean(a)}/></div>
 <p>{b} · {c} {['short','long'].includes(c)?'vowel':'tone'}</p><svg className="lg-contour" aria-hidden="true" viewBox="0 0 210 80"><path stroke="#dce3ee" d="M20 20H190M20 58H190"/><path d={lines[c]} stroke="#12635e" strokeWidth="6" strokeLinecap="round" fill="none"/></svg><p>{d}</p></>
 }
 if(id==='structure')return <><div className="pcm-row"><b className="lg-big" lang="lg">{name}</b><Copy value={name}/></div><p>{b} · Infinitive <span lang="lg">{c}</span></p><div className="lg-grid">{a.split(' ').map((v,i)=><div key={i} lang="lg"><b>{v}</b></div>)}</div><p>{d}</p></>;
 if(id==='compare'||id==='related'){
 const rn=id==='related';
 return <><div className="lg-grid">{[a,b,c].map((v,i)=><div key={i}><small>{(rn?['Oluganda','Ikinyarwanda','English']:['Oluganda','English','Kiswahili'])[i]} · {clean(v).split(' ').length} {v.includes(' ')?'words':'word'}</small><p lang={(rn?['lg','rw','en']:['lg','en','sw'])[i]}>{marked(v)}</p><Copy value={clean(v)}/></div>)}</div>{rn&&<p>{d}</p>}</>
 }
 return <><div className="pcm-row"><b>{name}</b><Copy value={a}/></div>
 <p className="pcm-quote" lang="lg">{a.split(/(Save|Entrée libre|Karibuni)/).map((v,i)=>i%2?<span key={i} lang={v==='Save'?'en':v==='Karibuni'?'sw':'sw'}>{v}</span>:v)}</p>
 <p>{id==='proverbs'?'English sense · ':''}{b}</p><p>{c}</p></>
}

export function Lessons(){return <>
<Tabs id="double" title="One consonant or two?" rows={doubles} intro="Choose a spelling. Read the highlighted letters together, then try the line in context. With kk, keep the closure a little longer before releasing it. With ss, sustain the hiss. The colour marks the letters under discussion."/>
<Tabs id="tone" title="Short and long vowels" rows={tone} intro="Compare the first two cards. The line stands for relative duration, without measuring a speaker. Other examples illustrate the five vowels in different settings. Only some are pairs differing by length alone."/>
<Tabs id="classes" title="Luganda noun classes" rows={pairs} intro="Switch from one to several. The headings use comparative Bantu numbering. Highlights show visible spelling changes, which may extend beyond a prefix."/>
<Tabs id="agreement" title="Follow the subject into the verb" rows={pairs} intro="Change the subject and compare the complete lines. Try Car to see how a verb can tell you what the noun leaves unstated."/>
<Tabs id="structure" title="How a Luganda word fits together" rows={forms} intro="Read the ordinary spelling first. The tiles separate teaching units such as subject, tense, object, stem and ending. Copy keeps the whole word intact."/>
</>}
export function Compare(){return <><Tabs id="compare" title="Luganda, English and Swahili" rows={compare} intro="Select a classroom label or a short message. Counts use spaces. The wording in each column reflects one reading."/><Tabs id="related" title="Luganda and Kinyarwanda" rows={related} intro="Look for both shared forms and differences in spelling. A matching word does not establish the language of a passage."/></>}
export function Writing(){return <Tabs id="examples" title="Fifteen writing situations" rows={examples} intro="Read each draft as its intended recipient. Which detail would you check before sending it?"/>}
export function Proverbs(){return <Tabs id="proverbs" title="Baganda sayings and everyday expressions" rows={proverbs} intro="The first five cards offer draft versions of sayings. The others show greetings and social expressions. Local wording and interpretation need fluent review."/>}
const sites:[string,number,number,string,string][]=[
["Kampala",32.58,.35,"Uganda","Compare an English shop sign with the Luganda directions a customer gives."],
["Entebbe",32.46,.06,"Uganda","Check whether a travel time refers to departure or arrival."],
["Masaka",31.73,-.34,"Uganda","Keep a market vendor’s local unit beside its translated description."],
["Jinja",33.2,.42,"Uganda","Ask whether a quotation was given in Lusoga or Luganda."],
["Gulu",32.3,2.77,"Uganda","Check who translated an Acholi interview for a radio audience."],
["Mbarara",30.65,-.61,"Uganda","Keep Runyankore names in the form the speaker supplies."],
["Mbale",34.18,1.08,"Uganda","Ask a local reader to check a Lugisu expression."],
["Mukono",32.75,.35,"Uganda","Compare a school circular with the message sent to parents."],
["Arua",30.91,3.03,"Uganda","Check the language of a Lugbara recording before choosing a transcriber."],
["Kigali",30.06,-1.94,"Rwanda","Compare the words for water across the two guides."],
["Kisumu",34.76,-.1,"Kenya","Preserve a Swahili greeting inside a Luganda story."],
["Bukoba",31.81,-1.33,"Tanzania","Confirm the local spelling of a landing site."],
["Juba",31.58,4.85,"South Sudan","Ask the editor which languages a cross-border bulletin needs."]];
export function Regions(){
 const [index,pick]=useState(0);
 const [name,lon,lat,country,note]=sites[index];
 return <section id="regions"><h2>Uganda and its neighbours</h2>
 <p>Choose one of thirteen places. The locator plots approximate coordinates with north at the top and a sketch of Lake Victoria for orientation. It does not draw national borders or assign languages to residents.</p>
 <div className="pcm-map"><svg viewBox="0 0 360 390" role="img" aria-label={name+' in '+country+' near the Great Lakes'}>
 <path d="M60 0V390M210 0V390M0 140H360M0 290H360" stroke="#b4cdbf" strokeDasharray="4 6"/>
 <path d="M140 251L177 249L210 242L233 258L230 292L202 328L156 315L146 278Z" fill="#5cadd0"/>
 <text x="13" y="25" fontSize="13" fill="#244767">N ↑</text><text x="12" y="246" fontSize="12" fill="#174f74">Lake Victoria</text>
 {sites.map(([n,x,y])=><circle key={n} cx={(x-29)*49} cy={(5.1-y)*49} r="4.5" fill="#254472" stroke="white"/>)}
 <circle cx={(lon-29)*49} cy={(5.1-lat)*49} r="8" stroke="#693416" fill="#ffcb60"/>
 <text x="183" y="352" fontSize="14" fill="#233965">{name}</text></svg>
 <div><div className="pcm-controls">{sites.map(([city],i)=><button key={city} type="button" aria-pressed={index===i} onClick={()=>pick(i)}>{city}</button>)}</div><div role="status"><b>{name}</b><p>{country} · {Math.abs(lat)}°{lat<0?'S':'N'} · {lon}°E</p>{note}</div></div></div></section>
}
