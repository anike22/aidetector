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
 const results=words.filter(([term,meaning,,,group])=>(!category||group===category)&&term.startsWith(letter)&&(term+' '+meaning).toLowerCase().includes(query.trim().toLowerCase()));
 return <section id="dictionary"><div className="al-label">Naijá word finder</div><h2>Nigerian Pidgin dictionary</h2>
 <p>Look up a phrase or search its meaning in English. Try “trouble” to compare two expressions. These short definitions describe one use at a time. Some words also circulate in Nigerian English and online slang.</p>
 <div className="pcm-controls pcm-search">
 <label>Pidgin or English<input type="search" value={query} onChange={e=>search(e.target.value)} placeholder="Try abeg or please"/></label>
 <label>Category<select value={category} onChange={e=>filter(e.target.value)}><option value="">All categories</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
 <button type="button" onClick={()=>{search('');filter('');pick('')}}>Reset</button></div>
 <div role="group" aria-label="First letter" className="pcm-controls pcm-alpha">{['',...alphabet].map(l=><button type="button" key={l} aria-pressed={letter===l} onClick={()=>pick(l)}>{l||'All'}</button>)}</div>
 <p role="status">{results.length?results.length+' of '+words.length+' expressions · Scroll inside the list to read more.':'No matching expressions. Reset the filters or try another spelling.'}</p>
 <div className="pcm-list" role="region" aria-label="Dictionary results" tabIndex={0} key={JSON.stringify([query,category,letter])}>{results.map(([term,meaning,sample,note,group])=><div key={term}>
 <div className="pcm-row"><strong lang="pcm">{term}</strong><Copy value={term}/></div><small>{group}</small><b>{meaning}</b>
 <p lang="pcm">{sample}</p>{note}</div>)}</div>
 </section>
}

const writing=[
 ['Everyday','Visiting','I dey outside. You fit open gate?','I’m outside. Can you open the gate?','Dey locates the visitor. The short request assumes both people know which gate. An isolated line hides that shared knowledge.'],
 ['Formal','Public notice','Everybody wey register for the training go collect ID card on Monday.','Everyone registered for training will receive an ID card on Monday.','Wey introduces the group that qualifies. A required date and item can make several independently written notices sound similar.'],
 ['Informal','Quick reply','Abeg, gimme five minutes. I still dey road.','Please give me five minutes. I’m still on my way.','Gimme suggests rapid speech. Guessing a writer’s identity from this contraction would overlook ordinary typing habits.'],
 ['Pidgin and English','University','Lecturer say make we use “Track Changes” so e go see wetin we edit.','The lecturer asked us to use Track Changes so the edits would be visible.','The interface label stays in English. Quoted software instructions may repeat across a class.'],
 ['Pidgin and Igbo','Welcome','Nnọọ, come sit down. How journey?','Welcome, have a seat. How was the journey?','The Igbo welcome comes before a Pidgin question. The speaker may be acknowledging a guest’s home language. A language label loses this social cue.'],
 ['Pidgin and Yoruba','Greeting','Ẹ káàárọ̀, ma. I bring the cloth wey you order.','Good morning, ma’am. I brought the fabric you ordered.','A respectful Yoruba greeting opens a delivery conversation. The shift can reflect the relationship between the speakers.'],
 ['Pidgin and Hausa','Thanks','Nagode. I don see the address wey you send.','Thank you. I’ve seen the address you sent.','Hausa thanks precedes a confirmation. One borrowed or quoted expression cannot establish the language of the entire exchange.'],
 ['Social media','Caption','See as everybody quiet when light come back 😂','Look how everyone went quiet when the power returned.','The video supplies the setup and the emoji suggests amusement. A text checker cannot recover the missing scene.'],
 ['Business','Order update','Two bags remain. If you pay today, we go deliver tomorrow.','Two bags are left. If you pay today we’ll deliver tomorrow.','A shop may reuse its order template while changing quantities. Compare the order record before questioning repeated wording.'],
 ['News','Traffic bulletin','Council say dem go close the bridge by six tomorrow morning.','The council says the bridge will close at six tomorrow morning.','This invented bulletin uses say to introduce a report. Check the source and date separately because style cannot verify news.'],
 ['Storytelling','Memory','As I open the box, na my old school uniform I see.','When I opened the box, I found my old school uniform.','Na focuses attention on the unexpected item. A vivid detail can be imagined as easily as remembered.'],
 ['Proverbs','Advice','Aunty point to the bags, say, “Head wey no wan think go carry load.”','Auntie pointed to the bags and said that poor planning brings extra work.','The frame is invented. The saying appears in Kabir’s study below. Recognising a common saying tells us little about the surrounding sentence.']
];
const comparisons=[
 ['Greeting','How far?','How far, my guy?','How are things?','How far','Friends might ask for news about an earlier plan. A stranger asking about distance needs a different reading.'],
 ['Movement','I dey come.','I’m coming.','I’m on my way.','dey','When someone steps away from a counter, the same phrase can promise a quick return. Watch which way the person moves.'],
 ['Question','Wetin dey happen?','What’s happening?','What is going on?','Wetin','The question word comes first. A greeting and a request for an explanation can sound alike.'],
 ['Clarification','I no understand.','I don’t understand.','Could you clarify that?','no','The formal version turns a statement into a polite request. That shift changes what the listener is expected to do.'],
 ['Suggestion','Make we go.','Let’s be going.','Let’s leave.','Make','The speaker includes the listener. A literal reading of make as creating something would miss the invitation.'],
 ['Reassurance','No wahala.','No problem at all.','That’s fine.','wahala','A short response can accept an apology or agree to help. The previous turn tells you which.'],
 ['Request','Abeg, help me.','Please, help me.','Could you help me?','Abeg','A friend might use abeg affectionately. In an argument the same word can express impatience.'],
 ['Completion','I don finish.','I’ve finished.','I have completed the task.','don','Don presents the task as complete. An editor may supply the task name when writing for an unfamiliar audience.'],
 ['Hope','E go better.','Things will get better.','The situation will improve.','go','The pronoun can stand for an entire situation. Go points forward to a hoped-for change.'],
 ['Attribution','Na who write am?','Who wrote it?','Who is the author?','Na','Na brings the identity question into focus. The object am depends on a document already under discussion.']
];
const grammar=[
 ['Dey','I dey work.','I’m working.','Compare “I dey house” (I’m at home). A following activity and a following location invite different readings.'],
 ['Don','I don finish.','I’ve finished.','In “E don dark”, the change to darkness matters now. Completion can also describe a new state.'],
 ['Go','I go call you.','I’ll call you.','Compare “I go market yesterday”. There go describes movement and yesterday locates it in time.'],
 ['No','I no know.','I don’t know.','In “No touch am”, the same negative form helps give a warning.'],
 ['Na','Na me write am.','I’m the one who wrote it.','Compare “Na my book” (It’s my book). One construction highlights the writer and the other identifies an object.'],
 ['Fit','She fit drive.','She can drive.','Ability differs from possibility. “Rain fit fall” means it may rain.'],
 ['Make','Make we go.','Let’s go.','Compare “Make John call me”. The speaker now wants someone else to act.'],
 ['Am','I see am.','I saw it.','Am can refer to a person too. Check who or what the earlier sentence introduced.'],
 ['Dem','Dem don come.','They’ve arrived.','After a noun, dem can signal a group, as in “the pikin dem” (the children).'],
 ['Bin','I bin tell you.','I told you earlier.','Compare “I bin dey sleep”. Bin places the scene in the past while dey shows an activity in progress.']
];
function Marked({text,term}:{text:string;term:string}){
 const index=text.toLowerCase().indexOf(term.toLowerCase());
 return <span lang="pcm">{text.slice(0,index)}<mark>{text.slice(index,index+term.length)}</mark>{text.slice(index+term.length)}</span>
}
function Panel({id,row}:{id:string;row:string[]}){
 const [name,a,b,c,d,e]=row;
 if(id==='compare')return <div>
 <div className="pcm-trio">{['Nigerian Pidgin','Nigerian English','Standard English'].map((label,i)=><div key={label}><small>{label}</small><strong>{i===0?<Marked text={a} term={d}/>:row[i+1]}</strong><Copy value={row[i+1]}/></div>)}</div>{e}</div>;
 const text=id==='grammar'?a:b;
 return <div><div className="pcm-row"><b>{id==='grammar'?name:a}</b><Copy value={text}/></div>
 <p className="pcm-quote" lang="pcm">{id==='grammar'?<Marked text={a} term={name}/>:text}</p>
 <p><i>{id==='grammar'?b:c}</i></p>{id==='grammar'?c:d}</div>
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
export function Writing(){return <Tabs id="examples" title="Explore Nigerian Pidgin examples" rows={writing} intro="Choose a setting and read the line with its intended audience in mind. These AI-drafted teaching examples await speaker review. Copy puts a sample on the clipboard and leaves your text untouched."/>}
export function Compare(){return <Tabs id="compare" title="Pidgin vs Nigerian English vs Standard English" rows={comparisons} intro="Pick a situation. These are possible ways to express the same intention. Nigerian English includes standard forms too. The last column often uses a more formal register for a wider audience."/>}
export function Grammar(){return <Tabs id="grammar" title="Nigerian Pidgin grammar explorer" rows={grammar} intro="Choose a marker to see where it sits. Read what comes after the highlighted word before deciding what job it does. These fixed examples draw on the language research below."/>}

const places:[string,number,number,string][]=[
 ['Warri',5.75,5.52,'Faraclas describes Pidgin as a first language for many families around Warri. Ask a narrator which expressions they first heard at home.'],
 ['Sapele',5.69,5.89,'Sapele also has generations of first-language speakers. A local writer can choose different spellings for a family message and a publication.'],
 ['Benin City',5.62,6.34,'Compare a market interview with its radio introduction. Which greetings did the presenter keep?'],
 ['Port Harcourt',7.01,4.82,'A caller may quote a workplace notice in English and explain it in Pidgin. Separate the quotation from the complaint.'],
 ['Lagos',3.39,6.45,'NaijaSynCor discusses the distinction between Naija and Nigerian English in Lagos. Listen for how a presenter shifts between a headline and a call for responses.'],
 ['Abuja',7.49,9.06,'An official announcement and a commuter’s summary can cover the same event. Check whether the summary has kept the original deadline.'],
 ['Calabar',8.33,4.95,'In an event invitation, a local greeting may address some guests while the directions in Pidgin address everyone.'],
 ['Uyo',7.93,5.04,'A campus host may repeat the venue in several languages. Check which phrases were supplied by the organiser.'],
 ['Enugu',7.49,6.46,'A student quoting an Igbo speaker might keep a greeting intact. Identify the speaker before editing the line.'],
 ['Onitsha',6.79,6.15,'In a trading message, confirm whether a price applies to one item or a carton. The previous exchange may supply the unit.'],
 ['Aba',7.37,5.11,'A maker might keep the customer’s English product name in a Pidgin update. Compare the wording with the original order.'],
 ['Asaba',6.73,6.2,'When reviewing film dialogue, separate the actor’s line from the subtitles and the director’s notes.'],
 ['Yenagoa',6.26,4.93,'A community bulletin may repeat travel directions. Find out which listeners were expected to hear each segment.'],
 ['Jos',8.89,9.93,'A music interview may alternate between lyrics and conversation. Mark the boundary before discussing a repeated phrase.'],
 ['Kaduna',7.44,10.52,'A broadcaster might thank a caller in Hausa and continue in Pidgin. Ask how the speaker understood the switch.']
];
export function Regions(){
 const [selected,choose]=useState(0);
 const [name,x,y,note]=places[selected];
 return <section id="regions"><h2>Where people use Nigerian Pidgin</h2>
 <p>Select a city for a reading exercise. These scenarios illustrate possible conversations. A city pin gives an approximate location and makes no claim about a distinct dialect, a resident’s identity or detector coverage.</p>
 <div className="pcm-map">
 <figure><svg viewBox="0 0 540 438" role="img" aria-label={'Nigeria with '+name+' marked'}>
 {areas.map((d,i)=><path key={i} d={d} fill="#aecfdf" stroke="white" strokeWidth="1.5"/>)}
 <g transform={'translate('+((x-2)*40)+' '+((14.3-y)*40)+')'}><circle r="15" fill="#262e80" stroke="white" strokeWidth="4"/><circle r="5" fill="#a5ffda"/></g>
 </svg><figcaption>{name} · Nigeria</figcaption></figure>
 <div><div className="pcm-controls" role="group" aria-label="City">{places.map(([n],i)=><button type="button" key={n} aria-pressed={selected===i} onClick={()=>choose(i)}>{n}</button>)}</div>
 <p role="status"><b>{name}</b> · {note}</p></div></div>
 <small>Simplified QGIS state outlines. See the <a href="https://apics-online.info/surveys/17">APiCS language survey</a> and <a href="https://ifra-nigeria.org/research/former-projects/183-naijasyncor-a-corpus-based-macro-syntactic-study-of-naija-nigerian-pidgin">NaijaSynCor project</a>.</small>
 <details><summary>Read all 15 city notes</summary>{places.map(([city,,,text])=><p key={city}><b>{city}</b> · {text}</p>)}</details>
 </section>
}
