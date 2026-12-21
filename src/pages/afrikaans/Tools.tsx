import {useRef,useState} from 'react';
import {words,compounds} from './words';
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
 return <section id="dictionary"><div className="al-label">Woordeboek · Word finder</div><h2>Afrikaans dictionary</h2>
 <p>Search in either language. Try “teacher” or “onderwyser”. Extra forms include plurals, related words and compound parts.</p>
 <div className="pcm-controls pcm-search">
 <label>Afrikaans or English<input type="search" value={query} onChange={e=>search(e.target.value)} placeholder="Try onderwyser or teacher"/></label>
 <label>Category<select value={category} onChange={e=>filter(e.target.value)}><option value="">All categories</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
 <button type="button" onClick={()=>{search('');filter('');pick('')}}>Reset</button></div>
 <div role="group" aria-label="First letter" className="pcm-controls pcm-alpha">{['',...alphabet].map(l=><button type="button" key={l} aria-pressed={letter===l} onClick={()=>pick(l)}>{l||'All'}</button>)}</div>
 <p role="status">{results.length?results.length+' of '+words.length+' expressions · Scroll inside the list to read more.':'No matching expressions. Reset the filters or try another spelling.'}</p>
 <div className="pcm-list" role="region" aria-label="Dictionary results" tabIndex={0} key={JSON.stringify([query,category,letter])}>{results.map(([term,meaning,sample,note,group,plural])=><div key={term}>
 <div className="pcm-row"><strong lang="af">{term}</strong><Copy value={term}/></div><small>{group}</small><b>{meaning}</b>
 {plural&&<small>Related forms · {plural}</small>}<p lang="af">{sample}</p>{note}</div>)}</div>
 </section>
}

const writing=[
['Standard','Die biblioteek sal Vrydag om 14:00 sluit. Bring asseblief alle boeke voor die tyd terug.','The library will close at two on Friday. Please return all books beforehand.','Public notice. The courteous instruction follows a time. Shared opening hours may explain identical lines.'],
['Conversation','Het jy die sleutels? Ek dog hulle lê op die tafel.','Do you have the keys? I thought they were on the table.','Spoken exchange. Dog carries the sense of thought. The question needs the other speaker’s reply.'],
['Academic','Van die twaalf houers het net drie ná die toets water gelek.','Of the twelve containers only three leaked water after the test.','Lab note. Net limits the count. Check the table for evidence of authorship and the number itself.'],
['Opstel','Toe die bus wegtrek, sien ek my eie naam op die nat ruit. My broer het dit van buite af geskryf.','As the bus pulled away I saw my own name on the wet window. My brother had written it from outside.','Essay opening. The second sentence looks back. Personal detail can also be invented.'],
['Mixed','Die lêer is op die shared drive, onder gister se datum.','The file is on the shared drive under yesterday’s date.','Work chat. An English label can match the interface. A language shift alone tells little about who wrote it.'],
['Kaaps','“Djy kan die stoel hier sit,” sê sy en skuif haar tas.','“You can put the chair here,” she says, moving her bag.','Illustrative dialogue. Djy represents one spelling choice. Consult the speaker before editing it. One word cannot identify a community.'],
['Namibia','Die bus vertrek môre uit Windhoek. Ons klim in Rehoboth af.','The bus leaves Windhoek tomorrow. We get off at Rehoboth.','Travel note. Place names locate a journey. They cannot establish which variety the writer speaks.','af-NA'],
['Informal','Is jy al daar? Wag gou, ek kom nou.','Are you there yet? Wait a moment, I’m coming now.','A message between friends. The timing of nou depends on the exchange. Too short to assess alone.'],
['News','Volgens die raad sal die pad eers Donderdag oop wees.','According to the council the road will only be open on Thursday.','Local report. Volgens attributes a claim. Confirm the date with the original notice.'],
['Business','Kan u die gewysigde kwotasie teen twaalfuur stuur?','Could you send the revised quotation by noon?','Client email. U signals formality. Recurring requests often share a template.'],
['Story','Die hek kraak twee keer. Van binne kraak iets terug.','The gate creaks twice. Something inside creaks back.','Short fiction. Repetition builds suspense and a reader may hear an echo a score misses.'],
['Spreekwoord','“Baie hande maak ligte werk,” sê Ouma en deel die skottelgoed uit.','“Many hands make light work,” says Grandma, handing out the dishes.','A familiar proverb invites help. Compare the scene around the shared phrase.'],
['Idioom','Met die sleutel in my sak val die aap uit die mou.','With the key in my pocket the secret comes out.','An idiom reveals a secret. Word-for-word translation would change the image and the rhythm.'],
['Translation','Hou die deur oop totdat almal binne is.','Keep the door open until everyone is inside.','Safety notice. Totdat sets an end point. A conventional equivalent can be independently chosen by many translators.']
];
const negatives=[
['Object','Ek lees die boek.','Ek lees *nie* die boek *nie*.','I am not reading the book.','The first marker precedes the object. The last closes the clause.'],
['Question','Hy verstaan die vraag.','Hy verstaan *nie* die vraag *nie*.','He does not understand the question.','Both markers belong to a single denial.'],
['Time','Ons gaan vandag skool toe.','Ons gaan *nie* vandag skool toe *nie*.','We are not going to school today.','Stress vandag to contrast today with another day.'],
['Past','Sy het die brief geskryf.','Sy het *nie* die brief geskryf *nie*.','She did not write the letter.','The participle comes before the final marker.'],
['Possession','Ek het geld.','Ek het *nie* geld *nie*.','I have no money.','Het expresses possession here.'],
['Nooit','Hy rook soms.','Hy rook *nooit nie*.','He never smokes.','Nooit supplies the frequency, even beside nie.'],
['Niemand','Iemand bel my.','*Niemand* bel my *nie*.','Nobody calls me.','The negative subject comes first.'],
['Niks','Ek hoor iets.','Ek hoor *niks nie*.','I hear nothing.','Niks replaces the object.'],
['Geen','Sy het tyd.','Sy het *geen* tyd *nie*.','She has no time.','Geen accompanies the noun.'],
['Nêrens','Ons kry dit êrens.','Ons kry dit *nêrens nie*.','We can’t find it anywhere.','The place expression carries the negative meaning.'],
['Short clause','Ek slaap.','Ek slaap *nie*.','I am not sleeping.','One nie suffices at the end of this short clause. Do not mechanically add a second.']
];
const grammar=[
['Time first','Ek skryf vandag.','Vandag *skryf* ek.','Today I write.','The finite verb stays second when the time phrase moves forward.'],
['Present','Ek skryf ’n brief.','Ons *skryf* ’n brief.','We write a letter.','Changing the subject leaves skryf intact.'],
['Past','Ek skryf ’n brief.','Ek *het* ’n brief *geskryf*.','I wrote a letter.','The auxiliary and participle frame the object.'],
['Future','Ek skryf ’n brief.','Ek *sal* ’n brief *skryf*.','I will write a letter.','The main verb moves to the end.'],
['Small forms','huis · boek · kat','*huisie* · *boekie* · *katjie*','little house, booklet, kitten','Compare boompie, kindjie and hondjie. Affection as well as size can motivate the choice.'],
['Plural','Een brug is oop.','Twee *brûe* is oop.','Two bridges are open.','The noun changes spelling. The verb stays the same.'],
['Comparison','Die pad is lank.','Die pad is *langer*.','The road is longer.','The comparison may refer to another route mentioned earlier.'],
['Adjective','Die pad is lank.','Dit is ’n *lang* pad.','It is a long road.','Before the noun, lank changes to lang.'],
['Separable verb','Ek wil opstaan.','Ek *staan* vroeg *op*.','I get up early.','The two written parts here express one action.'],
['Conjunction','Ek bly. Dit reën.','Ek bly *want* dit reën.','I stay because it is raining.','Want links two main clauses.'],
['Subordinate','Die trein is laat.','Ek weet *dat* die trein laat *is*.','I know the train is late.','Dat introduces a clause ending in is.'],
['Reported speech','Sy sê, “Ek is hier.”','Sy sê *dat sy hier is*.','She says she is here.','The pronoun and word order change together.'],
['Passive','Die kind lees die boek.','Die boek *word* deur die kind *gelees*.','The book is read by the child.','The book now receives first position.']
];
const marks=[
['ê','wêreld','world','Circumflex. Check the vowel in lêer (file) too.'],
['ë','reën','rain','Diaeresis. Start a new syllable at ë. Compare voël, oë, reëls, geëet and geëvalueer.'],
['ï','beïnvloed','influence','The vowels belong to separate syllables. Compare geïnteresseerd.'],
['ö','koöperasie','cooperation','The second o starts another syllable.'],
['û','brûe','bridges','Keep the circumflex in the plural of brug.'],
['ô','môre','tomorrow','Also appears in the greeting goeiemôre.'],
['é','néé','emphatic no','An acute accent can mark emphasis. Plain nee also exists.'],
['’n','’n Boek','a book','Apostrophe plus lowercase n. At the start of this sentence the following word takes the capital.']
];
const comparisons=[
['Greeting','Goeiemôre','Good morning','Goedemorgen','A shared greeting with different endings.'],
['Thanks','Dankie','Thank you','Dank je','An informal exchange. For a more formal Dutch response use dank u.'],
['Student','Ek is ’n student.','I am a student.','Ik ben een student.','Watch the verb and indefinite article.'],
['Reading','Ek lees ’n boek.','I am reading a book.','Ik lees een boek.','English can make the ongoing action explicit.'],
['Negative','Ek verstaan nie.','I don’t understand.','Ik begrijp het niet.','A short Afrikaans clause can end with a single nie.'],
['Music','Ek hou van musiek.','I like music.','Ik houd van muziek.','Compare the s and z spellings.'],
['Place','Waar woon jy?','Where do you live?','Waar woon je?','Informal second person in both questions.'],
['Letter','Ek skryf ’n brief.','I am writing a letter.','Ik schrijf een brief.','Notice sk and sch at the start of the verb.'],
['House','Die huis is groot.','The house is big.','Het huis is groot.','Die and het introduce the same noun here.'],
['Farewell','Tot môre.','See you tomorrow.','Tot morgen.','Môre carries the circumflex.'],
['False friend','Ek was amper laat.','I was almost late.','Ik was bijna te laat.','Dutch amper usually means barely. Translating by resemblance can reverse the emphasis.'],
['Formal','Kan u help?','Can you help?','Kunt u helpen?','U is a polite choice here. Dutch marks the verb differently.']
];

function Panel({id,row}:{id:string;row:string[]}){
 const [name,a,b,c,d,e]=row;
 const [negative,toggle]=useState(true);
 if(id==='compounds')return <>
 <div className="pcm-row"><div lang="af" className="af-word">{a.split('|').map((part,i)=><span key={i}>{part}</span>)}</div><Copy value={name}/></div>
 <div className="af-parts">{a.split('|').map((part,i)=><div key={i}><b lang="af">{part}</b>{b.split('|')[i]}</div>)}</div>
 <strong>{c}</strong><div className="pcm-row"><p lang="af">{d}</p><Copy value={d}/></div>{e}</>;
 if(id==='marks')return <><div className="pcm-row"><strong lang="af" className="af-word">{name}</strong><Copy value={name}/></div>
 <code>{Array.from(name).map(ch=>'U+'+ch.codePointAt(0)!.toString(16).toUpperCase().padStart(4,'0')).join(' + ')}</code>
 <p><b lang="af">{a}</b> · {b}</p><p>{c}</p>Without the mark for comparison · <s>{a.normalize('NFD').replace(/[\u0300-\u036f’]/g,'')}</s></>;
 if(id==='compare')return <><div className="pcm-trio">{['Afrikaans','English','Dutch'].map((l,i)=>{
 const t=row[i+1],n=t.split(' ').length;
 return <div key={l}><small>{l} · {n} {n===1?'word':'words'}</small><p lang={['af','en','nl'][i]}><b>{t}</b></p><Copy value={t}/></div>})}</div>{d}</>;
 if(id==='examples')return <><div className="pcm-row"><b>{name}</b><Copy value={a}/></div><p className="pcm-quote" lang={d||'af-ZA'}>{a}</p><p><i>{b}</i></p>{c}</>;
 const neg=id==='negation';
 return <>{neg&&<div className="pcm-controls">{['Affirmative','Negative'].map((v,i)=><button key={v} type="button" aria-pressed={negative===!!i} onClick={()=>toggle(!!i)}>{v}</button>)}</div>}
 {neg&&<noscript><p lang="af">{a}</p></noscript>}<div className="af-pair">{[a,b].map((v,i)=><div key={i} hidden={neg&&negative!==!!i}>
 <small>{neg?(i?'Negative':'Affirmative'):(i?'New form':'Starting point')}</small>
 <p lang="af">{v.split('*').map((t,j)=>j%2?<mark key={j}>{t}</mark>:t)}</p><Copy value={v.replaceAll('*','')}/></div>)}</div>
 {(!neg||negative)&&<p><i>{c}</i></p>}{neg&&!negative?'Read the positive statement first. Select Negative to see what changes.':d}</>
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

export function Writing(){return <Tabs id="examples" title="Afrikaans writing examples" rows={writing} intro="Read the same way an editor would. Who is speaking, and to whom? These AI-drafted teaching examples await fluent review. Copying a line leaves the checker alone."/>}
export function Compounds(){return <Tabs id="compounds" title="Build an Afrikaans compound" rows={compounds} intro="Read the right-hand part first to identify the thing. Then read left to find out what kind it is. Select a word to see its parts."/>}
export function Negation(){return <Tabs id="negation" title="How double negation works" rows={negatives} intro="Pick a context, then switch between the statement and its denial. The highlighted words work together."/>}
export function Grammar(){return <Tabs id="grammar" title="Afrikaans grammar in context" rows={grammar} intro="Follow the highlighted verb or noun. What changed when the writer moved the emphasis or changed the time?"/>}
export function Marks(){return <Tabs id="marks" title="Diacritics and special characters" rows={marks} intro="On a phone, hold a vowel to look for accented forms or copy a character below. Crossed-out spellings illustrate what can disappear during export."/>}
export function Compare(){return <Tabs id="compare" title="Afrikaans, English and Dutch" rows={comparisons} intro="Compare one meaning in three languages. Spaces separate words in these fixed examples. A contraction counts once."/>}
const places:[string,number,number,string][]=[
['Cape Town',18.42,-33.92,'Western Cape · Ask a speaker how to preserve a line of Kaaps in a community newsletter.'],
['Stellenbosch',18.86,-33.93,'Western Cape · Check which source a bilingual seminar summary paraphrases.'],
['George',22.46,-33.96,'Western Cape · Verify route names in a travel feature.'],
['Paarl',18.96,-33.73,'Western Cape · Compare two accounts of a school concert against the programme.'],
['Worcester',19.45,-33.65,'Western Cape · Preserve a quoted nickname in a local history.'],
['Upington',21.25,-28.45,'Northern Cape · Discuss the transcription of an Orange River oral history with its narrator.'],
['Kimberley',24.77,-28.74,'Northern Cape · Look for shared wording from a museum label.'],
['Pretoria',28.19,-25.75,'Gauteng · Match the date in a translation to the official notice.'],
['Johannesburg',28.05,-26.2,'Gauteng · Leave an English product name intact in Afrikaans copy.'],
['Bloemfontein',26.22,-29.12,'Free State · Compare a lecture summary with the student’s notes.'],
['Gqeberha',25.6,-33.96,'Eastern Cape · Check spellings of places cited in older documents.'],
['Potchefstroom',27.1,-26.71,'North West · Compare a technical word with the course glossary.'],
['Windhoek',17.08,-22.56,'Namibia · Find the original wording of a translated campus notice.'],
['Swakopmund',14.53,-22.68,'Namibia · Ask who supplied the caption for a coastal photograph.'],
['Walvis Bay',14.51,-22.96,'Namibia · Verify technical terms in a shipping bulletin.'],
['Rehoboth',17.08,-23.32,'Namibia · Preserve a family’s preferred spelling in an interview.'],
['Keetmanshoop',18.13,-26.57,'Namibia · Separate a shared weather forecast from personal observation.']
];
export function Regions(){
 const [selected,choose]=useState(0);
 const [name,x,y,note]=places[selected];
 return <section id="regions"><h2>Afrikaans in South Africa and Namibia</h2>
 <p>Pick a place to explore a possible editing task. The darker outline shows Namibia. Each pin locates a city, not a language variety.</p>
 <div className="pcm-map">
 <figure><svg viewBox="0 0 650 600" role="img" aria-label={'South Africa and Namibia with '+name+' marked'}>
 {areas.map((d,i)=><path key={i} d={d} fill={i?"#558593":"#b2dfdb"} stroke="white" fillRule="evenodd" strokeWidth="1.5"/>)}
 <g transform={'translate('+((x-11)*28)+' '+((-16-y)*31)+')'}><circle r="15" fill="#262e80" stroke="white" strokeWidth="4"/><circle r="5" fill="#a5ffda"/></g>
 </svg><figcaption>{name}</figcaption></figure>
 <div><div className="pcm-controls" role="group" aria-label="City">{places.map(([n],i)=><button type="button" key={n} aria-pressed={selected===i} onClick={()=>choose(i)}>{n}</button>)}</div>
 <p role="status"><b>{name}</b> · {note}</p></div></div>
 <small>Approximate city locations over simplified QGIS mainland outline. See <a href="#research">language sources</a>. Borders do not define speech communities.</small>
 <details><summary>Read all 17 city notes</summary>{places.map(([city,,,text])=><p key={city}><b>{city}</b> · {text}</p>)}</details>
 </section>
}
