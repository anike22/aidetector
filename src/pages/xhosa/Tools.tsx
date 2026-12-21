import {useRef,useState} from 'react';
import {words} from './words';
import areas from '../zulu/areas.json';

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
 const results=words.filter(([term,meaning,,,group,plural])=>(!category||group===category)&&term.toUpperCase().startsWith(letter)&&(term+' '+meaning+' '+(plural||'')).toLowerCase().includes(query.trim().toLowerCase()));
 return <section id="dictionary"><div className="al-label">Isichazi-magama · Word finder</div><h2>isiXhosa dictionary</h2>
 <p>Search in either language. Try “teacher” or “utitshala”. Some entries include class numbers, plural forms or click families. English examples give one possible reading.</p>
 <div className="pcm-controls pcm-search">
 <label>isiXhosa or English<input type="search" value={query} onChange={e=>search(e.target.value)} placeholder="Try utitshala or teacher"/></label>
 <label>Category<select value={category} onChange={e=>filter(e.target.value)}><option value="">All categories</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
 <button type="button" onClick={()=>{search('');filter('');pick('')}}>Reset</button></div>
 <div role="group" aria-label="First letter" className="pcm-controls pcm-alpha">{['',...alphabet].map(l=><button type="button" key={l} aria-pressed={letter===l} onClick={()=>pick(l)}>{l||'All'}</button>)}</div>
 <p role="status">{results.length?results.length+' of '+words.length+' expressions · Scroll inside the list to read more.':'No matching expressions. Reset the filters or try another spelling.'}</p>
 <div className="pcm-list" role="region" aria-label="Dictionary results" tabIndex={0} key={JSON.stringify([query,category,letter])}>{results.map(([term,meaning,sample,note,group,plural])=><div key={term}>
 <div className="pcm-row"><strong lang="xh">{term}</strong><Copy value={term}/></div><small>{group}</small><b>{meaning}</b>
 {plural&&<small>Notes · {plural}</small>}<p lang="xh">{sample}</p>{note}</div>)}</div>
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
const pairs=parse(`1/2 · Learner|Um*fundi|Aba*fundi|u*yafunda|ba*yafunda|The learner reads.|The learners read.|um → aba|u → ba
1/2 · Child|Um*ntwana|Aba*ntwana|u*yadlala|ba*yadlala|The child plays.|The children play.|um → aba|u → ba
3/4 · Tree|Um*thi|Imi*thi|u*yakhula|i*yakhula|The tree grows.|The trees grow.|um → imi|u → i
5/6 · Leaf|I*gqabi|Ama*gqabi|li*yawa|a*yawa|The leaf falls.|The leaves fall.|i → ama|li → a
7/8 · Chair|Isi*tulo|Izi*tulo|si*yawa|zi*yawa|The chair falls.|The chairs fall.|isi → izi|si → zi
9/10 · Dog|I*nja|Izi*nja|i*yabaleka|zi*yabaleka|The dog runs.|The dogs run.|i → izi|i → zi
9/10 · Book|I*ncwadi|Ii*ncwadi|in*kulu|zin*kulu|The book is big.|The books are big.|i → ii|in → zin (adjective)`);
function Part({word}:{word:string}){const [prefix,rest]=word.split('*');return <><mark>{prefix}</mark>{rest}</>}
function Pair({row,short}:{row:string[];short:boolean}){
 const [plural,set]=useState(0);
 const phrase=(i:number)=><span lang="xh"><Part word={row[i+1]}/> {!short&&<><Part word={row[i+3]}/>.</>}</span>;
 const full=(i:number)=>(row[i+1]+(short?'':' '+row[i+3]+'.')).replaceAll('*','');
 return <><div className="pcm-controls">{['Singular','Plural'].map((label,i)=><button type="button" key={label} aria-pressed={plural===i} onClick={()=>set(i)}>{label}</button>)}</div>
 <div aria-live="polite"><div className="pcm-row"><p lang="xh" className="xh-big">{phrase(plural)}</p><Copy value={full(plural)}/></div>{short?row[5+plural].split(' ')[1]:row[5+plural]}</div>
 <div className="xh-grid"><div><small>Noun beginning · {row[7]}</small>{phrase(0)}</div><div><small>{short?'Plural':('Agreement · '+row[8])}</small>{phrase(1)}</div></div>
 <p>{short?'The numbers label a class pair. Compare the highlighted beginnings before looking up the full noun.':'Read the marked beginnings together. The first marks the change in the noun. The second shows agreement.'}</p></>
}
const clicks=parse(`c · Dental|*c*ela|ask for|Touch behind the upper front teeth and release.|c · ch · gc · nc · ngc · nkc
ch|*ch*aza|explain|Listen for air following the dental release.|aspirated dental
nc|i*nc*wadi|book|Notice the nasal sound with the click.|nasal dental
q · Alveolar|i*q*anda|egg|The front of the tongue releases from the ridge behind the teeth.|q · qh · gq · nq · ngq · nkq
gq|i*gq*abi|leaf|Compare with the plain q in iqanda.|voiced alveolar
ngq|i*ngq*ondo|mind|Keep the three letters together when studying this spelling.|alveolar series
x · Lateral|i*x*esha|time|The air enters at the side of the tongue.|x · xh · gx · nx · ngx · nkx
xh|isi*Xh*osa|Xhosa language|The h marks aspiration here. Read Xh together.|aspirated lateral
nx|i*nx*alenye|part|Compare this nasal combination with the x in ixesha.|nasal lateral`);
const forms=parse(`Ndiyakuthanda|Ndi ya ku thand a|I love you.|I · present long form · you · love · final vowel
Ndiyafunda|Ndi ya fund a|I am reading.|I · present long form · read · final vowel
Siyafunda|Si ya fund a|We are studying.|we · present long form · study · final vowel
Bayafunda|Ba ya fund a|They are reading.|they · present long form · read · final vowel
Ndiyabhala|Ndi ya bhal a|I am writing.|I · present long form · write · final vowel
Siyabhala|Si ya bhal a|We are writing.|we · present long form · write · final vowel
Ndiyasebenza|Ndi ya sebenz a|I am working.|I · present long form · work · final vowel
Ndiyakubona|Ndi ya ku bon a|I see you.|I · present long form · you · see · final vowel
Ndiyathetha|Ndi ya theth a|I am speaking.|I · present long form · speak · final vowel
Ndiyahamba|Ndi ya hamb a|I am leaving.|I · present long form · go · final vowel`);
const compare=parse(`One listener|*Molo*.|*Sawubona*.|Hello.|Both greetings address one listener. Count the people you are addressing before choosing a form.
A group|*Molweni*.|*Sanibonani*.|Hello, everyone.|The English version adds a word to make the audience explicit.
How are you?|Unjani?|Unjani?|How are you?|An identical short greeting gives little evidence about which language surrounds it.
Thanks|*Ndiyabulela*.|*Ngiyabonga*.|Thank you.|Both the opening and the part expressing gratitude differ.
Reading|*Ndi*yafunda.|*Ngi*yafunda.|I am reading.|The first person changes. In a different setting this could describe studying.
Affection|*Ndi*yakuthanda.|*Ngi*yakuthanda.|I love you.|The object is inside the verb. English puts it after the verb.
School|Isikol*o*|Isikol*e*|School|Check the final vowel before accepting an automatic spelling suggestion.
Tree|Umthi|Um*u*thi|Tree|The additional vowel matters. A dictionary may also list other senses.
Water|Amanzi|Amanzi|Water|A label on a bottle may be identical in both languages.
Book|Incwadi|Incwadi|Book|A letter is another possible meaning. Look for an address or a signature.
Books|*Ii*ncwadi|*Izi*ncwadi|Books|The plural reveals a contrast hidden by the singular. Preserve both initial vowels in isiXhosa.
Classroom|*Ndi*funda incwadi.|*Ngi*funda incwadi.|I am reading a book.|A following object changes the example compared with the standalone reading card.
Notice|Isikol*o* sivaliwe.|Isikol*e* sivaliwe.|The school is closed.|The last vowel of the subject changes while the second word stays the same.`);
const writing=parse(`Notice|Ithala leencwadi liza kuvalwa ngentsimbi yesibini ngoLwesihlanu. Ncedani nibuyise iincwadi kusasa.|The library will close at two on Friday. Please return books in the morning.|The closing time is the new information. Repetition of the library name in a series of notices follows an editorial convention.
Conversation|Molo, Lindiwe. Usenayo incwadi yam? Ndiyifuna ngomso.|Hello, Lindiwe. Do you still have my book? I need it tomorrow.|A reader who knows the book can follow the reference. A checker has no access to that friendship.
Academic|Kubafundi abalishumi, abasixhenxe bakhetha ukufunda kusasa. Abanye bakhetha ukuhlwa.|Of ten learners, seven preferred reading in the morning. The others preferred the evening.|These are invented figures for a writing exercise. A real report should explain how the learners were asked.
Isincoko|Ndayivula incwadi endala. Phakathi kwamaphepha ndafumana ileta eyayibhalwe ngumakhulu.|I opened the old book. Between the pages I found a letter written by my grandmother.|Two sentences set up the story. Ask what the letter changes for the narrator.
English mix|Ndiza kuthumela i-email emva kwentlanganiso.|I will send an email after the meeting.|The English term sits inside an isiXhosa sentence. Preserve it if quoting the speaker.
Afrikaans mix|Uthe kum, “Baie dankie,” waza wancuma.|She said “Thank you very much” to me and smiled.|The quotation changes language. The English pronoun supplies context absent from the verb.
City travel|Ndilinde ibhasi eKhayelitsha. Ndiza kukufowunela xa ndifika.|I am waiting for a bus in Khayelitsha. I will call you when I arrive.|A place name identifies a stop. It cannot identify a dialect or the person who sent the message.
Message|Uphi? Sesifikile. Silinde ngasesangweni.|Where are you? We have arrived. We are waiting by the gate.|Short turns make sense to the recipient but supply almost no evidence for authorship.
News|Abahlali baseMthatha badibene ngoMvulo ukuze baxoxe ngamanzi.|Mthatha residents met on Monday to discuss water.|A fictional lead. In reporting, confirm the date, the participants and the purpose with your notes.
Business|Siyifumene iodolo yakho. Siza kuthumela impahla ngomso.|We have received your order. We will send the goods tomorrow.|An approved customer reply is often reused. Compare it with the company template first.`);
function Panel({row,id}:{row:string[];id:string}){
 const [name,a,b,c,d]=row;
 if(id==='agreement'||id==='classes')return <Pair row={row} short={id==='classes'}/>;
 const marked=(v:string)=>v.split('*').map((s,i)=>i%2?<mark key={i}>{s}</mark>:s);
 if(id==='compare')return <><div className="xh-grid">{[a,b,c].map((v,i)=><div key={i}><small>{['isiXhosa','isiZulu','English'][i]} · {v.split(' ').length} {v.includes(' ')?'words':'word'}</small><p lang={['xh','zu','en'][i]}>{marked(v)}</p><Copy value={v.replaceAll('*','')}/></div>)}</div><p>{d}</p></>;
 if(id==='clicks')return <><div className="pcm-row"><b className="xh-big" lang="xh">{marked(a)}</b><Copy value={a.replaceAll('*','')}/></div><p>{b} · {d}</p><p>{c}</p></>;
 if(id==='structure')return <><div className="pcm-row"><b lang="xh">{name}</b><Copy value={name}/></div><div className="xh-grid">{a.split(' ').map((part,i)=><div key={i}><strong lang="xh">{part}</strong><small>{c.split(' · ')[i]}</small></div>)}</div><p>{b}</p></>;
 return <><div className="pcm-row"><b>{name}</b><Copy value={a}/></div><p lang="xh" className="pcm-quote">{name==='Afrikaans mix'?<>Uthe kum, “<span lang="af">Baie dankie</span>,” waza wancuma.</>:a}</p><p>{b}</p><small>{c}</small></>
}
export function Lessons(){return <>
 <Tabs id="agreement" title="Follow the subject across a sentence" intro="Choose a class pair, then switch from one subject to several. Try the book last to see adjective agreement." rows={pairs}/>
 <h3>Why do the two beginnings move together?</h3>
 <p>A learner may change the subject from one child to several while revising a story. The writer also has to revisit the verb. Start with the child card and cover the first word. The beginning of the verb still gives a clue about the subject. Now try the tree. A single tree and a single child can both go with u-, but the plural trees and children take different forms. That is why looking for a single plural ending would miss the pattern.</p>
 <p>In the book card the description means big. Compare <span lang="xh">incwadi inkulu</span> with <span lang="xh">iincwadi zinkulu</span>. The second word describes the book directly. The highlighted part includes the agreement material for this adjective. These are reading aids showing visible changes. A full grammatical analysis would also explain the internal structure of each prefix.</p>
 <Tabs id="compare" title="isiXhosa, isiZulu and English side by side" intro="Choose a meaning. Highlighting shows a spelling or expression worth comparing. Counts use spaces. Copy one language at a time." rows={compare}/>
 <h3>Try the book test</h3><p>Start with the singular book card. If a list contains only this word, which language is it written in? You cannot tell from that item alone. Change to books and read both beginnings aloud. A cataloguer combining two school inventories could easily lose the distinction by accepting every correction from one spelling dictionary. Find out which language each school used before merging the records.</p>
 <p>For a second exercise, compare Reading with Classroom. An English translation can keep the words “I am reading” in both sentences. In the neutral isiXhosa example a following book changes how the verb is written. Try explaining the choice to a partner without referring to the word count. The <a href="/zulu-ai-detector">Zulu guide</a> gives more practice reading isiZulu on its own terms.</p>
 <Tabs id="clicks" title="Read the click letters c, q and x" rows={clicks} intro="Choose a family or one of its related spellings. The highlight locates the letters inside the word. This is a written guide with no microphone or audio analysis."/>
 <div className="xh-grid">{['Dental · c','Alveolar · q','Lateral · x'].map((n,i)=><div key={n}><b>{n}</b><svg viewBox="0 0 140 80" aria-hidden="true"><path d="M25 68V38Q25 6 70 6T115 38V68" fill="none" stroke="#526584" strokeWidth="6"/><ellipse cx="70" cy="50" rx="31" ry="24" fill="#bceadd"/><circle cx={i===2?36:70} cy={[14,26,50][i]} r="7" fill="#8b3c16"/></svg>{['Behind front teeth','Ridge behind teeth','Side of tongue'][i]}</div>)}</div>
 <p>The sketch looks down on the mouth with the front teeth at the top. The dot indicates the approximate front release or side opening. A click involves another closure farther back. Listen to a fluent speaker for the timing. The family rows group spellings by their basic release. Read the consonant group as a unit before looking for the next vowel.</p>
 <Tabs id="structure" title="What fits inside one isiXhosa word?" intro="Each tile pairs a written part with its job in this example. Copy keeps the whole word intact." rows={forms}/>
 <p>Compare the three forms ending in <span lang="xh">-funda</span>. In a study group the speaker might be talking about herself, including the group or pointing to readers at another table. The first part changes with that choice. In the forms with <span lang="xh">-ku-</span>, the person seen or loved is also represented inside the word. The final vowel belongs to the form shown here. Other constructions can change it.</p>
 <Tabs id="classes" title="Noun classes in pairs" rows={pairs} intro="Read the class numbers from left to right. The highlighted letters show what changes in writing, including vowels that can be easy to overlook."/>
 <p>To practise, label two drawings of a classroom. Draw one chair in the first and three in the second. Use the chair card to write both labels, then do the same for a book. The labels express a contrast in number even before you give the exact quantity. Use the agreement exercise above to turn a label into a statement.</p>
 </>}
export function Examples(){return <Tabs id="examples" title="Ten isiXhosa writing situations" intro="These short, illustrative drafts are for discussion. Copy an example to your own notes. No example has an assigned detector score." rows={writing}/>}
const sites=[
 ['Eastern Cape',273,365,'Mthatha, Gqeberha, East London, Bhisho, Makhanda, Komani, Butterworth and Mdantsane','Compare the names on a local notice with the spelling used by the person you interviewed. Preserve the original wording in a direct quotation.'],
 ['Western Cape',117,393,'Cape Town and Khayelitsha','A transit message might combine an isiXhosa instruction with an English or Afrikaans destination. Check the sign before translating the destination.'],
 ['Gauteng',353,166,'Johannesburg and Pretoria','For a university group project, record who translated each quotation and who checked it against the interview.'],
 ['Free State',295,246,'Bloemfontein','A school circular may address readers of several languages. Compare the date, venue and action in each version.'],
 ['KwaZulu-Natal',422,249,'Durban','Ask the speaker which language they intended before changing a shared Nguni expression.']
] as const;
export function MapGuide(){
 const [index,set]=useState(0);
 const [name,,,places,note]=sites[index];
 return <section id="regions"><h2>Reading across South Africa</h2><p>Pick a province for a writing exercise. The map shows approximate locations within South Africa. The dots indicate examples, with no claims about dialect boundaries or local detection performance.</p>
 <div className="pcm-map"><svg role="img" aria-label={name+' in South Africa, approximate location'} viewBox="0 0 505 440"><path d={areas[0]} fill="#437179" fillRule="evenodd"/>{sites.map(([n,a,b],j)=><circle key={n} cx={a} cy={b} r={index===j?13:6} fill={index===j?'#ffcb60':'white'}/>)}</svg><div><div className="pcm-controls">{sites.map(([n],j)=><button type="button" key={n} aria-pressed={index===j} onClick={()=>set(j)}>{n}</button>)}</div><div role="status"><b>{name}</b><p>{places}</p>{note}</div></div></div>
 <p>Statistics South Africa reports the language used most often at home. That measure cannot tell you which language someone writes at work or studies in. A learner can move between isiXhosa, English and Afrikaans in one day. For a writer in Lesotho, Zimbabwe or elsewhere, begin with their own description of the audience and language choices.</p></section>
}
