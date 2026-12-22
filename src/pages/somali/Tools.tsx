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
 return <section id="dictionary"><div className="al-label">Qaamuus · Word finder</div><h2>Somali dictionary</h2>
 <p>Search in either language. Try “teacher” or “macallin”. Some entries include related forms. English examples give one possible reading.</p>
 <div className="pcm-controls pcm-search">
 <label>Somali or English<input type="search" value={query} onChange={e=>search(e.target.value)} placeholder="Try macallin or teacher"/></label>
 <label>Category<select value={category} onChange={e=>filter(e.target.value)}><option value="">All categories</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
 <button type="button" onClick={()=>{search('');filter('');pick('')}}>Reset</button></div>
 <div role="group" aria-label="First letter" className="pcm-controls pcm-alpha">{['',...alphabet].map(l=><button type="button" key={l} aria-pressed={letter===l} onClick={()=>pick(l)}>{l||'All'}</button>)}</div>
 <p role="status">{results.length?results.length+' of '+words.length+' expressions · Scroll inside the list to read more.':'No matching expressions. Reset the filters or try another spelling.'}</p>
 <div className="pcm-list" role="region" aria-label="Dictionary results" tabIndex={0} key={JSON.stringify([query,category,letter])}>{results.map(([term,meaning,sample,note,group,plural])=><div key={term}>
 <div className="pcm-row"><strong lang="so">{term}</strong><Copy value={term}/></div><small>{group}</small><b>{meaning}</b>
 {plural&&<small>Notes · {plural}</small>}<p lang="so">{sample}</p>{note}</div>)}</div>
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

const vowels=parse(`u · bur|b*u*r|flour|b*uu*r|hill|A recipe needs flour. A route description may mention a hill.
i · jid|j*i*d|road|j*ii*d|pull|Check whether someone names a road or asks you to move something.
i · dhig|dh*i*g|put down|dh*ii*g|blood|The dh at the beginning stays together in both words.
a · bar|b*a*r|spot|b*aa*r|investigate|Read the whole instruction. Both forms have other uses.
e · sed|s*e*d|share or portion|s*ee*d|tendon|A discussion of dividing food suggests the short form.
i · xir|x*i*r|close|x*ii*r|shave|These can both be commands. The object helps identify the action.
o · bog|b*o*g|page|b*oo*g|wound|A page number and a medical account offer different clues.
a · tag|t*a*g|go|t*aa*g|strength|One possible reading of each is shown. Length survives in plain text.
a · milk|b*a*d|sea|c*aa*no|milk|Listen for the duration of the first vowel.
e · song|d*e*g|settle|h*ee*s|song|Read the highlighted part before reading the whole word.
i · table|*i*lmo|child|m*ii*s|table|The first vowel in ilmo is short.
o · rain|q*o*r|write|r*oo*b|rain|Keep the two o letters in a weather report.
u · book|g*u*ri|house|b*uu*g|book|A house and a book make useful labels for a classroom picture.
a · tea|q*a*lin|pen|sh*aa*h|tea|Both words can occur in a café conversation.
e · field|h*e*l|find|b*ee*r|farm|A long vowel can occur before a single final consonant.
u · market|dh*u*l|land|s*uu*q|market|The same vowel letter occurs once in dhul and twice in suuq.`);
const spellings=parse(`C|*c*aano|milk|A voiced pharyngeal consonant. Do not give it the English sound in cat.
X|*x*alay|last night|A voiceless pharyngeal sound. Compare c with x using a fluent speaker’s example.
Q|*q*alin|pen|A stop made farther back than k, near the uvula.
Dh|*dh*agax|stone|A single consonant written with two letters. Listen for the curled tongue position.
Kh|*kh*amiis|Thursday|A fricative heard in loanwords. Keep both letters together.
Sh|*sh*imbir|bird|Think of the first sound in English ship.
Apostrophe|su*'*aal|question|The apostrophe represents a glottal stop. A curly one may come from a phone keyboard.
rr|ca*rr*uur|children|Consonant length and vowel length both matter here. Look for uu as well.
aa|c*aa*no|milk|Read the first vowel as a long unit.
ee|h*ee*s|song|One vowel sound occupies the two highlighted letters.
ii|m*ii*s|table|Keep both i letters in a typed label.
oo|r*oo*b|rain|The two o letters mark duration.
uu|b*uu*g|book|Compare the ending with buugga in the next exercise.`);
const structure=parse(`Buug|buug|book|A noun without an attached article.|Waxaan helay buug.|I found a book.
Buugga|buug ga|the book|The definite ending meets a final g. Both letters appear.|Buugga akhri.|Read the book.
Buugaag|buug aag|books|Compare the new ending with the singular. This pattern does not apply to every noun.|Waxaan iibsaday buugaag.|I bought books.
Guri|guri|house|A bare noun can introduce a new place.|Waxaan arkay guri.|I saw a house.
Guriga|guri ga|the house|The article follows the noun.|Guriga eeg.|Look at the house.
Guryo|gury o|houses|Notice the y in the plural stem.|Waxay dhiseen guryo.|They built houses.
Gurigayga|guri gayga|my house|The attached material expresses possession. These tiles group visible spelling units.|Kani waa gurigayga.|This is my house.
Arday|arday|student|The surrounding phrase supplies more information about the learner.|Waxaan ahay arday.|I am a student.
Ardayda|arday da|the students|The ending marks a definite plural in this example.|Ardayda u sheeg.|Tell the students.
Qalinka|qalin ka|the pen|Compare the k in this ending with the g in guriga.|Qalinka ii dhiib.|Pass me the pen.`);
const sentences=parse(`Reading|Waxaan|akhrinayaa|buug.|I am reading a book.|The opening includes a first-person marker. The book follows the action.
Writing|Waxaan|qorayaa|warqad.|I am writing a letter.|The same beginning works with a new action and a new object.
Movement|Ardaygu|wuxuu aadayaa|dugsiga.|The student is going to school.|The subject form ends in u. Ask where the student is going.
Play|Carruurtu|way|ciyaarayaan.|The children are playing.|The last word gives the action. There is no separate object here.
Question|Ma|akhriyey|buugga?|Did he read the book?|The opening signals a yes or no question in this setting.
Focus|Buugga|ayaan|akhriyey.|It was the book that I read.|The book comes first. Read this as an answer to a question about what was read.
Preference|Waxaan|jeclahay|afkayga.|I love my language.|The final word contains the idea of possession.
Purpose|Waxaan|rabaa|inaan wax barto.|I want to learn.|The last group expresses what the speaker wants.`);
const compare=parse(`Greeting|Salaan|Greeting|تحية|A noun naming the act of greeting.
Thanks|Mahadsanid|Thank you|شكراً|English uses two space-separated words for this response.
Water|Biyo|Water|ماء|A common label on a supply list.
Book|Buug|Book|كتاب|These are dictionary forms without an English article.
School|Dugsi|School|مدرسة|An institution can also be referred to by its proper name.
Student|Arday|Student|طالب|The Arabic example is masculine. A feminine version would use a different ending.
Teacher|Macallin|Teacher|معلم|Compare the roles of teacher and learner when translating a school notice.
House|Guri|House|منزل|A family may use a different term for home.
Friend|Saaxiib|Friend|صديق|The Arabic form here is masculine.
Education|Waxbarasho|Education|تعليم|Compare the topic with the name of a particular school.
Language|Luqad|Language|لغة|The Somali word af also has this sense.
Pen|Qalin|Pen|قلم|Compare writing tools rather than assuming shared spelling.
Request|Biyo i sii.|Give me water.|أعطني ماءً.|The requested item appears first in Somali and last in English.
Reading|Waxaan akhrinayaa buug.|I am reading a book.|أقرأ كتاباً.|Different word counts can describe exactly the same scene.`);
const examples=parse(`Notice|Maktabaddu waxay furmaysaa siddeedda subaxnimo. Fadlan buugaagta ku soo celi waqtigooda.|The library opens at eight in the morning. Please return books on time.|Repeated instructions often come from a shared notice.
Conversation|Ma soo socotaa? Haa, hadda ayaan guriga ka baxay.|Are you on your way? Yes, I have just left home.|Two voices share a short message. Separate them before discussing style.
Academic|Waxaan barbar dhignay laba qoraal oo ka hadlaya roobka. Midkood wuxuu soo xigtay xogtii sannadkii hore.|We compared two texts about rainfall. One cited last year’s data.|For a real paper give the exact year and name the dataset.
Essay|Markii aan suuqa imid, waxaan maqlay cod aan aqaan. Ayeeyaday ayaa shaah iibinaysay.|When I arrived at the market, I heard a familiar voice. My grandmother was selling tea.|The second sentence answers the question raised by the first.
English mix|Fadlan riix “Save” ka hor intaadan bixin.|Please press Save before leaving.|A quoted button label preserves the interface wording.
Arabic mix|Farriintu waxay ku bilaabatay “السلام عليكم” ka dibna waxay sheegtay waqtiga kulanka.|The message began with a greeting of peace and then gave the meeting time.|Keep the quoted greeting isolated so punctuation stays legible.
Diaspora|Markii aan Stockholm ka soo wacay, hooyo weli waxay joogtay suuqa.|When I called from Stockholm, Mum was still at the market.|A place name identifies one end of a call, without establishing a speaker’s background.
Chat|Xaggee joogtaa? Iridda ayaan taaganahay.|Where are you? I am at the gate.|Shared context supplies which gate. A short exchange gives little basis for authorship review.
News|Dadweynaha ayaa maanta isugu yimid xarunta degmada si ay uga hadlaan biyaha.|Residents gathered at the district centre today to discuss water.|An invented lead for practice. Replace today with a verified date in an archive.
Business|Dalabkaagii waan helnay. Berri ayaan kuu soo diraynaa alaabta.|We received your order. We will send the goods tomorrow.|A reusable customer reply can sound consistent across many writers.
Story|Wiilkii wuxuu furay sanduuqii. Gudaha waxaa ku jiray hal warqad oo keliya.|The boy opened the box. Inside was just one letter.|Definite nouns suggest the audience already knows the boy and the box.
Maahmaah|Markii ay wada shaqeeyeen ayay hooyo tiri, “Iskaashato ma kufto.”|When they worked together, Mum remarked that people who cooperate stand firm.|Distinguish the traditional saying from its new narrative setting.
Gabay|Awoowe ayaa gabay tiriyey. Waxaan qoray erayadii aan xusuustay.|Grandfather recited a poem. I wrote down the words I remembered.|This is prose about a performance. Memory can leave gaps in a transcription.
Translation|Kulanku wuxuu bilaabanayaa sagaalka subaxnimo.|The meeting starts at nine in the morning.|Check whether the translation retains the time of day and whether the meeting has already happened.`);
const poetry=parse(`Gabay|*B*iyo *b*adan *b*aa *b*eerta gaaray.|Plenty of water reached the farm.|Biyo ayaa gaaray beerta.|Gabay has metrical rules beyond a repeated opening. Count the marked b sounds in this practice sentence.
Geeraar|*G*eed *g*uudkiisa *g*orgor baa jooga.|An eagle is at the top of a tree.|Gorgor ayaa geed saaran.|Listen for how a performer groups the words. A line of printed text cannot recover that delivery.
Jiifto|*D*abayl *d*egan ayaa dhulka martay.|A gentle breeze passed over the land.|Dabayl ayaa dhacday.|Compare d with dh. The word beginning with dh has a different initial consonant.
Buraanbur|*H*ooyo *h*adal *h*abboon bay tiri.|Mother spoke fitting words.|Hooyo si fiican bay u hadashay.|Consider the social setting and women’s performance traditions alongside sound.
Hees|*R*oob baa *r*ajo noo keenay.|Rain brought us hope.|Roobkii waan ku faraxnay.|The two r words link an event with a feeling. A melody could stretch a vowel without changing its spelling.`);
function Panel({row,id}:{row:string[];id:string}){
 const [name,a,b,c,d,e]=row;
 const clean=(v:string)=>v.replaceAll('*','');
 const mark=(v:string)=>v.split('*').map((piece,i)=>i%2?<mark key={i}>{piece}</mark>:piece);
 const [show,toggle]=useState(true);
 if(id==='vowels')return <><div className="so-grid">{[a,c].map((v,j)=><div key={v}><small>{j?'Long':'Short'}</small><strong lang="so">{mark(v)}</strong><p>{j?d:b}</p><Copy value={clean(v)}/></div>)}</div>
 <p>{clean(a).replace(/([aeiou])/,'$1$1')===clean(c)?'Only the vowel spelling changes.':'Listening practice with two different words.'} {e}</p></>;
 if(id==='alphabet')return <><div className="pcm-row"><strong className="so-big" lang="so">{mark(a)}</strong><Copy value={clean(a)}/></div><p>{b} · {c}</p></>;
 if(id==='structure'||id==='sentences'){
 const parts=id==='structure'?a.split(' '):[a,b,c];
 const value=parts.join(id==='structure'?'':' ');
 return <><div className="pcm-row"><strong lang="so">{value}</strong><Copy value={value}/></div>
 <div className="so-grid">{parts.map((v,j)=><div key={j}><small>{id==='structure'?(j?'Ending':'Stem'):'Group '+(j+1)}</small><b lang="so">{v}</b></div>)}</div>
 {id==='structure'?<><p>{b} · {c}</p><p lang="so">{d}</p>{e}</>:<><p>{d}</p>{e}</>}</>
 }
 if(id==='compare')return <><div className="so-grid">{[a,b,c].map((v,i)=><div key={i}><small>{['Af-Soomaali','English','Arabic'][i]} · {v.split(' ').length} {v.includes(' ')?'words':'word'}</small><p lang={['so','en','ar'][i]} dir={i===2?'rtl':'ltr'}>{v}</p><Copy value={v}/></div>)}</div><p>{d}</p></>;
 if(id==='poetry')return <><div className="pcm-controls"><button type="button" aria-pressed={show} onClick={()=>toggle(!show)}>Highlight initials</button></div>
 <p lang="so" className="pcm-quote">{show?mark(a):clean(a)}</p><Copy value={clean(a)}/><p>{b}</p><small>Plainer retelling</small><p lang="so">{c}</p><p>{d}</p></>;
 return <><div className="pcm-row"><b>{name}</b><Copy value={a}/></div><p lang="so" className="pcm-quote">{name==='Arabic mix'?<>Farriintu waxay ku bilaabatay “<bdi lang="ar" dir="rtl">السلام عليكم</bdi>” ka dibna waxay sheegtay waqtiga kulanka.</>:name==='English mix'?<>Fadlan riix “<span lang="en">Save</span>” ka hor intaadan bixin.</>:a}</p><p>{b}</p><small>{c}</small></>
}
export function Sounds(){return <>
 <Tabs id="vowels" title="Short and long Somali vowels" intro="Choose a pair. The first eight cards isolate vowel length. The remaining cards compare the same vowel in different words. Read the highlighted letters as one unit." rows={vowels}/>
 <div className="so-grid">{['a','e','i','o','u'].map(v=><div key={v}><strong lang="so">{v} → {v+v}</strong><svg viewBox="0 0 120 30" aria-hidden="true"><rect x="0" y="2" height="8" width="44" rx="4" fill="#5258a5"/><rect x="0" y="18" height="8" width="88" rx="4" fill="#167563"/></svg></div>)}</div>
 <p>The bars represent a contrast in length. Real timing depends on the speaker and the phrase. Try a small experiment with a line about buying flour. Write it by hand, type it on a phone and compare the two versions. If predictive text has supplied a hill, one added letter has changed what someone bought. A spelling change is easy to explain even when you cannot tell which device made it.</p>
 <Tabs id="alphabet" title="Somali letters and digraphs" intro="Choose a spelling to find it inside a word. These notes describe writing and offer pronunciation cues. There is no microphone or voice analysis." rows={spellings}/>
 <p lang="so" className="al-box">B · T · J · X · KH · D · R · S · SH · DH · C · G · F · Q · K · L · M · N · W · H · Y<br/>A · E · I · O · U</p>
 <p>When sorting a class vocabulary list, agree how to handle digraphs before comparing the results. A computer may place every word starting with d in one group. A reader looking for dh may expect a separate heading. Our dictionary uses the first typed letter for navigation. Search for the full combination to narrow the results.</p>
 </>}
export function Forms(){return <>
 <Tabs id="structure" title="From buug to buugga" intro="Follow the written stem and ending. These are simplified reading aids. Copy always preserves the whole form." rows={structure}/>
 <p>Imagine a reader arriving halfway through a story. The writer has already introduced a book, but the reader sees only the instruction to open it. The ending in <span lang="so">buugga</span> signals that the book is identifiable. Ask where it first appeared before labelling a repeated noun unnecessary. The second occurrence can carry information about what the reader already knows.</p>
 <Tabs id="sentences" title="What is the sentence answering?" intro="Choose a sentence and compare its groups with the English reading. The divisions follow this example only. The same position can serve different purposes." rows={sentences}/>
 <p>Ask what someone is reading and then ask who is reading. The answers may describe the same event while placing different information in focus. Somali uses forms including <span lang="so">baa</span> and <span lang="so">ayaa</span> to draw attention to parts of a statement. In <span lang="so">Buugga ayaan akhriyey</span>, the speaker singles out the book. An English editor might use emphasis or a longer construction to do the same job.</p>
 <Tabs id="compare" title="Somali, English and Arabic together" intro="Start with a word, then try Request and Reading. Arabic runs right to left within its own card. The numbers count space-separated units in these examples." rows={compare}/>
 </>}
export function Writing(){return <Tabs id="examples" title="Writing in fourteen settings" rows={examples} intro="Read the draft, its English interpretation and the question it raises. These illustrative examples have no assigned AI score."/>}
export function Poetry(){return <Tabs id="poetry" title="Listen for a repeated opening" intro="These original practice sentences illustrate sound patterns. The labels introduce genres for discussion. None of the lines is presented as an authenticated poem or a demonstration of the full metre." rows={poetry}/>}

const sites=[["Mogadishu",45.32,2.05,"Check whether a notice uses Muqdisho or Mogadishu. Retain the version on the original document."],["Hargeisa",44.06,9.56,"Compare Hargeysa and Hargeisa before combining two catalogues."],["Bosaso",49.18,11.28,"A port schedule may use Boosaaso. Match the destination and date together."],["Garowe",48.48,8.4,"Preserve Garoowe when quoting a local headline."],["Kismayo",42.55,-0.36,"Compare Kismaayo with the spelling on a shipping document."],["Baidoa",43.65,3.12,"Ask a speaker what language a recording uses before assigning a transcript to Maay or Somali."],["Berbera",45.01,10.44,"Read a passenger notice and a cargo notice separately. Their repeated words may serve different purposes."],["Beledweyne",45.2,4.74,"When comparing river reports, check the reporting day as well as the place."],["Djibouti City",43.15,11.59,"A notice may quote French or Arabic alongside Somali. Identify the issuing language."],["Jigjiga",42.8,9.35,"In the Somali Region of Ethiopia, compare the spelling on each version of a multilingual form."],["Garissa",39.65,-0.45,"Keep the official English name of a Kenyan institution when explaining it in Somali."],["Wajir",40.06,1.75,"A classroom prompt may be in English while interview notes are in Somali. Label both."],["Mandera",41.87,3.94,"Check whether a border report describes a town or a wider area."],["Nairobi",36.82,-1.29,"Use the original Swahili or English wording of a sign when a Somali explanation refers to it."]] as const;
export function Regions(){
 const [index,pick]=useState(0);
 const [name,lon,lat,note]=sites[index];
 return <section id="regions"><h2>Somali writing across the Horn of Africa</h2>
 <p>Choose a city to locate it and try a reading exercise. This approximate coastal locator plots longitude and latitude. It shows neither political boundaries nor the distribution of speakers.</p>
 <div className="pcm-map"><svg viewBox="0 0 360 360" role="img" className="so-map" aria-label={name+' at approximately '+Math.abs(lat)+' degrees '+(lat<0?'south':'north')+' and '+lon+' degrees east'}>
 <path d="M0 0H108L143 45L149 35L156 44L143 51L171 76L201 64L230 65L263 49L305 41L329 29L318 69L308 88L296 125L258 175L229 208L198 239L172 256L151 284L136 300L106 340L95 360H0Z" fill="#b4ded7"/>
 <path d="M0 280H360" stroke="#335969" strokeDasharray="3 5"/><g fontSize="12" fill="#224661"><text x="8" y="274">Equator</text><text x="205" y="28">Gulf of Aden</text><text x="242" y="302">Indian Ocean</text><text x="12" y="22">N ↑</text></g>
 {sites.map(([n,x,y],i)=><circle key={n} cx={(x-35)*20} cy={(14-y)*20} r={i===index?8:3.7} fill={i===index?'#ffc357':'#24486a'} stroke={i===index?'#6a3202':'white'}/>)}</svg>
 <div><div className="pcm-controls">{sites.map(([city],i)=><button type="button" key={city} onClick={()=>pick(i)} aria-pressed={i===index}>{city}</button>)}</div><div role="status"><b>{name}</b><p>{Math.abs(lat)}°{lat<0?'S':'N'} · {lon}°E</p>{note}</div></div></div>
 <p>These examples span Somalia, including locations in the area commonly called Somaliland, as well as Djibouti, Ethiopia and Kenya. The labels help locate writing situations. They imply no position on political status. A city of residence cannot tell you a writer’s first language, dialect or preferred spelling.</p></section>
}