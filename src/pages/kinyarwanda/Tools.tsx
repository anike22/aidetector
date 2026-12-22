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
 return <section id="dictionary"><div className="al-label">Inkoranyamagambo · Word finder</div><h2>Kinyarwanda dictionary</h2>
 <p>Search in either language. Try “teacher” or “umwarimu”. Some nouns include plurals and conventional class numbers. English examples give one possible reading.</p>
 <div className="pcm-controls pcm-search">
 <label>Kinyarwanda or English<input type="search" value={query} onChange={e=>search(e.target.value)} placeholder="Try umwarimu or teacher"/></label>
 <label>Category<select value={category} onChange={e=>filter(e.target.value)}><option value="">All categories</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
 <button type="button" onClick={()=>{search('');filter('');pick('')}}>Reset</button></div>
 <div role="group" aria-label="First letter" className="pcm-controls pcm-alpha">{['',...alphabet].map(l=><button type="button" key={l} aria-pressed={letter===l} onClick={()=>pick(l)}>{l||'All'}</button>)}</div>
 <p role="status">{results.length?results.length+' of '+words.length+' expressions · Scroll inside the list to read more.':'No matching expressions. Reset the filters or try another spelling.'}</p>
 <div className="pcm-list" role="region" aria-label="Dictionary results" tabIndex={0} key={JSON.stringify([query,category,letter])}>{results.map(([term,meaning,sample,note,group,plural])=><div key={term}>
 <div className="pcm-row"><strong lang="rw">{term}</strong><Copy value={term}/></div><small>{group}</small><b>{meaning}</b>
 {plural&&<small>Notes · {plural}</small>}<p lang="rw">{sample}</p>{note}</div>)}</div>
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


const pairs=parse(`1/2 · Child|*Umw*ana|*Ab*ana|*a*riga|*ba*riga|The child studies.|The children study.|A vowel next to the prefix changes how the beginning looks. Follow a and ba in the verb.
1/2 · Person|*Umu*ntu|*Aba*ntu|*a*ragenda|*ba*ragenda|The person walks.|The people walk.|Compare the shared ntu ending. The singular and plural subjects take different verb beginnings.
1/2 · Student|*Umu*nyeshuri|*Aba*nyeshuri|*a*randika|*ba*randika|The student writes.|The students write.|Keep the action fixed while changing the number of writers.
1/2 · Teacher|*Umw*arimu|*Ab*arimu|*a*rigisha|*ba*rigisha|The teacher teaches.|The teachers teach.|The visible singular beginning differs from umu in umuntu.
3/4 · Hill|*Umu*sozi|*Imi*sozi|ni *mu*remure|ni *mi*remire|The hill is high.|The hills are high.|Compare this plural with abantu. Similar singular beginnings do not predict the same plural.
5/6 · School|*I*shuri|*Ama*shuri|*ri*rafunguye|*a*rafunguye|The school is open.|The schools are open.|Look beyond the noun to ri and a.
7/8 · Book|*Igi*tabo|*Ibi*tabo|ni *cy*iza|ni *by*iza|The book is good.|The books are good.|The adjective changes from cyiza to byiza. The linking word ni stays the same.
7/8 · Tree|*Igi*ti|*Ibi*ti|*ki*rakura|*bi*rakura|The tree grows.|The trees grow.|The subject marker ki corresponds to the singular noun beginning igi in this example.
9/10 · House|*Inzu*|*Inzu*|ni *n*ini|ni *n*ini|The house is big.|The houses are big.|Even the descriptions here can look identical. Try iyi nzu for this house and izi nzu for these houses.
9/10 · Car|*Imodoka*|*Imodoka*|*i*ragenda|*zi*ragenda|The car moves.|The cars move.|The noun has the same spelling. Watch the verb to recover number.
11/10 · Language|*Uru*rimi|*In*dimi|*ru*rahinduka|*zi*rahinduka|The language changes.|The languages change.|There is a change inside the noun too. Memorise the pair rather than cutting off a fixed number of letters.`);
const forms=parse(`Ndiga|Ndiga|I study|kwiga|Compare the beginning with turiga. Sound changes obscure a simple boundary before the i of the stem.
Turiga|Turiga|We study|kwiga|The speaker includes others. Compare the opening with the one in bariga.
Bariga|Bariga|They study|kwiga|The subject can be the children mentioned earlier.
Ndandika|Ndandika|I write|kwandika|The sequence at the start reflects adjacent sounds coming together. Avoid treating nd as a reusable independent word.
Turandika|Turandika|We write|kwandika|The action remains writing. The speaker includes a group.
Ndasoma|N da som a|I read|gusoma|First person, present construction, root for reading and final vowel. These are visible pieces of this form.
Turasoma|Tu ra som a|We read|gusoma|Tu represents we. Compare the following ra with the spelling in ndasoma.
Ndagukunda|N da gu kund a|I love you|gukunda|Gu points to the person addressed. Kund carries the central meaning.
Ndagushimira|N da gu shimir a|I thank you|gushimira|The object is inside the verb. The English translation puts you after the action.
Ndakora|N da kor a|I work|gukora|The root kor also occurs in expressions about doing a task.`);
const tone=parse(`gusiba · short|gus*i*ba|erase|short|An instruction about a word on a board.
gusiba · long|gus*i*ba|be absent|long|An attendance record can supply the missing context.
gutaka · short|gut*a*ka|cry out|short|Think about a sudden sound in response to pain.
gutaka · long|gut*a*ka|decorate|long|A room being prepared for a celebration suggests this reading.
urutoki · short|urut*o*ki|finger|short|A hand supplies a clue.
urutoki · long|urut*o*ki|banana grove|long|A farmer may be talking about land.
umuntu|um*u*ntu|person|low|The highlighted vowel is long in the teaching recording and stays low.
ururimi|urur*i*mi|language|high|Listen for higher pitch on the vowel before the last syllable.
inyana|iny*a*na|calf|high|The teaching transcription marks the a with high tone.
munini|mun*i*ni|big|high|Compare the pitch of the two i vowels in the cited example.
umwana|umw*a*na|child|falling|The pitch begins higher and moves down over the long vowel.
umunyu|um*u*nyu|salt|falling|Compare the movement with the low example umuntu.
umwami|umw*a*mi|king|rising|The pitch moves up over a long vowel in this example.
umunani|umun*a*ni|eight|rising|Try hearing the change near the end rather than stressing the entire word.
umwanya|umw*a*nya|time or space|rising|The rise occurs across the highlighted vowel in the cited form.`);
const kirundiSource=parse(`Book|igitab*o*|igitab*u*|The final vowel changes. Preserve the spelling on a book cover.
Books|ibitab*o*|ibitab*u*|The same final contrast survives the plural.
School|ishu*ri*|ishu*re*|Compare the final vowels in an address.
Student|umunyeshu*ri*|umunyeshu*re*|The school contrast appears inside the word for a learner.
Students|abanyeshu*ri*|abanyeshu*re*|Notice the plural beginning before checking the end.
Thing|i*ki*ntu|i*c*intu|A spelling difference can occur before the same stem.
Things|ibintu|ibintu|The visible distinction in the singular disappears here.
Country|igihugu|igihugu|The shared word does not tell you which country a document concerns.
Question|ikibazo|ikibazo|Context may point to a problem instead of a classroom question.
Answer|igi*su*bizo|i*ny*ishu|Different vocabulary can fill the same role.
House|inzu|inzu|A single label offers little evidence of language.
Water|amazi|amazi|Check the rest of a sign before identifying its language.
Milk|amata|amata|Look for a full instruction on the carton.
Person|umuntu|umuntu|An identical noun can occur in either text.
People|abantu|abantu|Compare the singular and plural in both columns.
Child|umwana|umwana|A picture caption may be identical.
Children|abana|abana|Check the verb if you are studying agreement.
Tree|igiti|igiti|The same written form can occur in two school inventories.
Trees|ibiti|ibiti|The plural retains the shared stem.
Work|gukora|gukora|This infinitive can also refer to doing something.
To read|gusoma|gusoma|The object can help determine the intended sense.
To write|kwandika|kwandika|Compare what follows the verb.
Thank you|Murakoze|Murakoze|A shared formula is a weak clue to the language of a longer message.
News|amakuru|amakuru|In conversation the word may be part of a greeting.
Market|isoko|isoko|Check if the speaker means a place to trade or a source.`);
const kirundi=kirundiSource.map(([topic,rw,rn,note])=>[topic,rw,rn,topic,note]);
const compare=parse(`Hello|Muraho|Hello|Bonjour
Thanks|Murakoze|Thank you|Merci
Water|Amazi|Water|Eau
Book|Igitabo|Book|Livre
School|Ishuri|School|École
Student|Umunyeshuri|Student|Élève
Teacher|Umwarimu|Teacher|Enseignant
House|Inzu|House|Maison
Friend|Inshuti|Friend|Ami
Education|Uburezi|Education|Éducation
Language|Ururimi|Language|Langue
Pen|Ikaramu|Pen|Stylo
Knowledge|Ubumenyi|Knowledge|Connaissances
Technology|Ikoranabuhanga|Technology|Technologie
Research|Ubushakashatsi|Research|Recherche
One reader|Umwana arasoma.|The child is reading.|L’enfant lit.
Several readers|Abana barasoma.|The children are reading.|Les enfants lisent.
A request|Mpa igitabo.|Give me the book.|Donne-moi le livre.`);

const examples=parse(`Notice|Inama y’ababyeyi izaba ku wa Gatanu saa cyenda z’amanywa. Muzane amakaye y’abana.|The parents’ meeting will be on Friday at three in the afternoon. Bring the children’s notebooks.|A familiar notice can recur every term. Confirm the local time convention before translating the hour.
Conversation|Wazanye igitabo? Yego, kiri mu gikapu cyanjye.|Did you bring the book? Yes, it is in my bag.|Kiri points back to the book. The answer alone loses that link.
Academic|Twabajije abanyeshuri icumi. Batandatu muri bo basoma nyuma y’amasomo.|We interviewed ten students. Six of them read after class.|Figures are invented for practice. A real report needs the sampling method and interview date.
Essay|Nkimara kugera ku ishuri, nabonye igiti twateye umwaka ushize. Cyari kimaze gukura.|As soon as I arrived at school I saw the tree we planted last year. It had grown.|The second sentence carries the tree forward without repeating its name.
English mix|Kanda ahanditse “Save” kugira ngo ubike inyandiko.|Press Save to keep the document.|A quoted interface label helps the user find a control.
French mix|Ku rugi hari handitse ngo “Entrée libre”. Twinjiye tutishyuye.|The door said Free admission. We went in without paying.|The sign supplies a reason for the action. Keep its wording distinct from the narration.
Swahili mix|Yatubwiye ati “Karibuni” maze aratwereka aho twicara.|He welcomed us and showed us where to sit.|The plural Swahili welcome belongs to the speaker.
Diaspora|Nandikiye nyogokuru ndi i Montréal. Yansubije mu Kinyarwanda.|I wrote to my grandmother from Montréal. She replied in Kinyarwanda.|A city name and a French accent do not establish the language of the letter.
Message|Nageze ku ishuri. Uri he?|I reached the school. Where are you?|Shared context explains which school. This short text has little value for detection.
News|Abaturage ba Huye bateraniye ku isoko kuganira ku isuku.|Residents of Huye met at the market to discuss cleanliness.|Fictional news lead. Confirm location and purpose before publishing an actual report.
Business|Twakiriye ubutumwa bwanyu. Turaboherereza urutonde rw’ibiciro ejo.|We received your message. We will send the price list tomorrow.|Check the tense before translating ejo. The price list itself may be standard.
Story|Yafunguye ikaye asangamo ibaruwa. Ntiyari azi uwayanditse.|She opened the notebook and found a letter. She did not know who wrote it.|The English pronoun is an interpretation. Ask for the wider story before assuming gender.
Proverb|Nyuma yo kudufasha, ati “Akebo kajya iwa mugarura.”|After helping us, the speaker reminded us that kindness is returned.|Listen for the difference between a gentle reminder and a demand.
Poetry|Imvura iragwa, umuhanda uracecetse. Numva ibitonyanga ku mabati.|Rain falls and the road is quiet. I hear drops on the metal roof.|An original descriptive exercise. Repeating sounds can give the lines a rhythm.
Translation|Dushobora gutangira ejo nitubona ibikoresho.|We can start tomorrow if we receive the materials.|A translation that removes the condition would turn a possibility into a promise.`);
const proverbs=parse(`The bird|Akanyoni katagurutse ntikamenya iyo bweze.|A little bird that stays put cannot know where the crop is ripe.|A student considering a first visit to a library may need encouragement to explore.
Unity|Ubumwe ni imbaraga.|Unity is strength.|During a group project, ask which task was easier when shared.
The hen|Agahinda k’inkoko kamenywa n’inkike yatoyemo.|The enclosure where a hen pecked knows its sorrow.|A witness close to a difficulty may recognise what a distant observer misses.
Young tree|Igiti kigororwa kikiri gito.|A tree is straightened while young.|A mentor might use this image to encourage early guidance.
Basket|Akebo kajya iwa mugarura.|A small basket goes to the home of one who returns it.|Consider the continuing relationship between neighbours exchanging gifts.
Wisdom|Utazi ubwenge ashima ubwe.|Someone who lacks wisdom praises their own.|A speaker might be inviting the listener to hear a second opinion.
Hunters|Abahigi benshi bayobya imbwa uburari.|Many hunters confuse a dog following a trail.|Too many competing directions can make a shared task harder.
Birds and guards|Abarinzi bajya inama inyoni zijya iyindi.|Guards make one plan while birds make another.|An audience may respond to a plan in ways the organisers did not anticipate.
Meeting again|Abadapfuye ntibabura kubonana.|Those still alive will find a way to meet again.|Depending on tone this can express hope or warn that a dispute remains open.
Grief|Agahinda si uguhora urira.|Sorrow does not mean crying all the time.|Someone can be grieving quietly. Avoid judging their feelings solely from visible behaviour.`);
const marked=(s:string)=>s.split('*').map((part,i)=>i%2?<mark key={i}>{part}</mark>:part);
const clean=(s:string)=>s.replaceAll('*','');
function Panel({id,row}:{id:string;row:string[]}){
 const [index,set]=useState(0);
 const [name,a,b,c,d,,,g]=row;
 if(id==='classes'||id==='agreement'){
 const short=id==='classes';
 const phrase=(i:number)=>row[1+i]+(short?'':' '+row[3+i]+'.');
 return <><div className="pcm-controls">{['Singular','Plural'].map((v,i)=><button key={v} type="button" aria-pressed={index===i} onClick={()=>set(i)}>{v}</button>)}</div>
 <div aria-live="polite"><div className="pcm-row"><p className="rw-big" lang="rw">{marked(phrase(index))}</p><Copy value={clean(phrase(index))}/></div>{short?row[index+5].split(' ')[1]:row[index+5]}</div>
 <div className="rw-grid">{[0,1].map(i=><div key={i}><small>Class {name.split(' ')[0].split('/')[i]} · {i?'plural':'singular'}</small><p lang="rw">{marked(phrase(i))}</p></div>)}</div><p>{g}</p></>
 }
 if(id==='tone'){
 const lines:Record<string,string>={low:'M20 58H190',high:'M20 20H190',falling:'M20 20Q95 20 190 58',rising:'M20 58Q105 58 190 20',short:'M20 39H95',long:'M20 39H190'};
 return <><div className="pcm-row"><b lang="rw" className="rw-big">{marked(a)}</b><Copy value={clean(a)}/></div>
 <p>{b} · {c} {['short','long'].includes(c)?'vowel':'tone'}</p><svg className="rw-contour" aria-hidden="true" viewBox="0 0 210 80"><path stroke="#dce3ee" d="M20 20H190M20 58H190"/><path d={lines[c]} stroke="#12635e" strokeWidth="6" strokeLinecap="round" fill="none"/></svg><p>{d}</p></>
 }
 if(id==='structure')return <><div className="pcm-row"><b className="rw-big" lang="rw">{name}</b><Copy value={name}/></div><p>{b} · Infinitive <span lang="rw">{c}</span></p><div className="rw-grid">{a.split(' ').map((v,i)=><div key={i} lang="rw"><b>{v}</b></div>)}</div><p>{d}</p></>;
 if(id==='compare'||id==='kirundi'){
 const rn=id==='kirundi';
 return <><div className="rw-grid">{[a,b,c].map((v,i)=><div key={i}><small>{(rn?['Ikinyarwanda','Ikirundi','English']:['Ikinyarwanda','English','Français'])[i]} · {clean(v).split(' ').length} {v.includes(' ')?'words':'word'}</small><p lang={(rn?['rw','rn','en']:['rw','en','fr'])[i]}>{marked(v)}</p><Copy value={clean(v)}/></div>)}</div>{rn&&<p>{d}</p>}</>
 }
 return <><div className="pcm-row"><b>{name}</b><Copy value={a}/></div>
 <p className="pcm-quote" lang="rw">{a.split(/(Save|Entrée libre|Karibuni)/).map((v,i)=>i%2?<span key={i} lang={v==='Save'?'en':v==='Karibuni'?'sw':'fr'}>{v}</span>:v)}</p>
 <p>{id==='proverbs'?'Literal image · ':''}{b}</p><p>{c}</p></>
}

export function Lessons(){return <>
<Tabs id="classes" title="Which nouns change when you count them?" intro="Choose a pair, then switch number. Class numbers identify grammatical groups. Colour shows the visible beginning or an unchanged form. Full sentences appear below." rows={pairs}/>
<p>A familiar first exercise is to label one book and a shelf of books. Try it again with a photograph of a car park. You may write exactly the same noun beneath a picture of one car and a picture of six. A reader who uses the noun alone to count objects will get stuck. Ask someone to describe what the cars are doing instead.</p>
<Tabs id="agreement" title="Follow agreement through a whole sentence" intro="Choose Car to see a change in the verb alone. Book shows an adjective changing after ni. Compare both sentences before switching the highlighted line." rows={pairs}/>
<h3>What if the noun and the description both stay the same?</h3>
<p>Use the house example to make two captions. In <span lang="rw">iyi nzu</span> the writer points to one house. In <span lang="rw">izi nzu</span> the writer points to several. The small word before the noun resolves the question. A line break that leaves it on the previous page can remove the very information a reader needs.</p>
<p>Now compare a writer referring to one book with a writer referring to several. In <span lang="rw">Igitabo ni cyiza</span> and <span lang="rw">Ibitabo ni byiza</span>, two positions change. A quick edit that replaces only the noun leaves a disagreement. Ask the writer to point to both positions. This is a useful editing exercise even when you have no reason to question authorship.</p>
<Tabs id="structure" title="Read the verb from the inside" intro="Compare each written form with its infinitive. Tiles show simplified parts where they are visible. Fused forms stay whole. Copy always keeps the ordinary spelling." rows={forms}/>
<p>One word can tell a listener both who is acting and who receives the action. Look at the two forms that address another person. The English words I and you take separate spaces. Their counterparts sit inside a single written verb in these examples. Changing the spacing for a detector would change the passage that you want to study.</p>
<Tabs id="tone" title="Tone and vowel length in context" intro="Select a reading. The first six cards show relative duration by line length. The others use height for pitch and a curve for movement. These are schematic cues based on the University of Texas examples, with no recorded audio." rows={tone}/>
<p>Compare the two readings of <span lang="rw">gusiba</span>. On a classroom board the teacher may ask someone to erase an answer. In a register the teacher may be talking about absence. Unmarked writing can leave both readings open. In a text message, a school register and a dictionary, the way pronunciation is indicated can differ. Check the conventions of the publication you are editing.</p>
<p>The vowel letters a, e, i, o and u are familiar to many readers. A high pitch on a vowel and extra time spent producing it are separate properties. A longer vowel can have changing pitch. Compare the child and king cards. The graphics describe teaching examples, without measuring a particular speaker. For actual pronunciations, follow the two phonology links at the end.</p>
</>}
export function Compare(){return <>
<Tabs id="kirundi" title="Kinyarwanda and Kirundi side by side" intro="Compare 25 study items. Marked sections draw attention to different spellings. An unmarked pair can look identical on paper. Select a topic and copy either form separately." rows={kirundi}/>
<p>A school inventory provides a simple test. Start with the book, then compare the plural. A reader can recognise the shared beginning of both forms and still miss the final vowel. Now switch to the people in the classroom. The school spelling reappears in the word for a learner. Look up a term in the source language before assuming the other column is an acceptable correction.</p>
<p>For a harder test, copy only the words for water, milk and a tree onto a blank sheet. Can a reader confidently identify the language of the list? Ask for the full sentence or the name of the original publication. Even where the two languages share words, a writer may follow different conventions for spelling, punctuation or phrasing.</p>
<Tabs id="compare" title="Kinyarwanda, English and French" intro="Start with a label, then compare one reader with several. The numbers count units separated by spaces. Each translation illustrates one possible setting." rows={compare}/>
<p>Compare <span lang="fr">L’enfant lit</span> with <span lang="fr">Les enfants lisent</span>. The French article, noun and verb each carry a clue. English changes child to children and is to are. In Kinyarwanda the beginning of the verb matters. A careful translation checks the number of readers long before it compares the number of words.</p>
<div className="al-box"><b>Another Great Lakes comparison</b><p><span lang="rw">igitabo / ibitabo</span> in Kinyarwanda and <span lang="sw">kitabu / vitabu</span> in Swahili both distinguish one book from several. The languages have their own spelling and agreement patterns. Try the <a href="/swahili-ai-detector">Swahili guide</a> for full Kiswahili examples.</p></div></>}
export function Writing(){return <Tabs id="examples" title="Fifteen writing situations" rows={examples} intro="These short drafts are teaching examples. Read the context and translation together. No AI scores have been assigned."/>}
export function Proverbs(){return <Tabs id="proverbs" title="Imigani y’imigenurano" rows={proverbs} intro="Select a familiar image. Read its approximate literal meaning first, then consider the situation in which someone might say it. Local wording can vary."/>}
const sites=[["Kigali",30.06,-1.94,"Rwanda","Read the two language versions of a city notice and check which office issued each."],["Huye",29.74,-2.6,"Rwanda","In a student report separate the lecturer’s question from the student’s own answer."],["Musanze",29.63,-1.5,"Rwanda","When translating a tour description, retain the local name of a trail."],["Rubavu",29.26,-1.7,"Rwanda","Check the destination and direction of a journey across the border."],["Muhanga",29.76,-2.08,"Rwanda","For a market report, compare the price per item with the price per basket."],["Rusizi",28.91,-2.48,"Rwanda","A place name can refer to a district or a river. Keep the surrounding words."],["Nyagatare",30.33,-1.29,"Rwanda","Record whether a farmer gave the number for one season or a whole year."],["Rwamagana",30.43,-1.95,"Rwanda","Compare a parent’s message with the original school announcement."],["Goma",29.23,-1.68,"DR Congo","Identify the speaker’s own choice of language before translating a quotation."],["Bukavu",28.86,-2.5,"DR Congo","Check whether a French label and a Swahili instruction belong to the same service."],["Kisoro",29.7,-1.28,"Uganda","Ask a local reader about Rufumbira forms rather than silently imposing a school spelling."],["Kabale",29.99,-1.25,"Uganda","Keep the language of an interview separate from the language of the edited report."],["Bujumbura",29.36,-3.38,"Burundi","Check the Kirundi spelling against the actual institution name on a document."]] as const;
export function Regions(){
 const [index,pick]=useState(0);
 const [name,lon,lat,country,note]=sites[index];
 return <section id="regions"><h2>Writing across the African Great Lakes</h2>
 <p>Choose one of thirteen places. The locator plots approximate coordinates with north at the top and Lake Kivu for orientation. It does not draw national borders or assign languages to residents.</p>
 <div className="pcm-map"><svg viewBox="0 0 360 390" role="img" aria-label={name+' in '+country+' near the Great Lakes'}>
 <path d="M60 0V390M210 0V390M0 140H360M0 290H360" stroke="#b4cdbf" strokeDasharray="4 6"/>
 <path d="M64 96L98 110L87 139L70 147L71 176L46 209L40 225L33 197L43 177L28 159L43 134L44 113Z" fill="#5cadd0"/>
 <text x="13" y="25" fontSize="13" fill="#244767">N ↑</text><text x="12" y="246" fontSize="12" fill="#174f74">Lake Kivu</text>
 {sites.map(([n,x,y])=><circle key={n} cx={(x-28.6)*150} cy={(-y-1)*150} r="4.5" fill="#254472" stroke="white"/>)}
 <circle cx={(lon-28.6)*150} cy={(-lat-1)*150} r="8" stroke="#693416" fill="#ffcb60"/>
 <text x="183" y="352" fontSize="14" fill="#233965">{name}</text></svg>
 <div><div className="pcm-controls">{sites.map(([city],i)=><button key={city} type="button" aria-pressed={index===i} onClick={()=>pick(i)}>{city}</button>)}</div><div role="status"><b>{name}</b><p>{country} · {Math.abs(lat)}°S · {lon}°E</p>{note}</div></div></div></section>
}
