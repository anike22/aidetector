import {useRef,useState} from 'react';
import areas from './areas.json';

function Copy({value,label}:{value:string;label:string}){
 const [feedback,show]=useState('');
 return <span className="yo-copy"><button type="button" aria-label={'Copy '+label} onClick={async()=>{
  try{await navigator.clipboard.writeText(value);show('Copied');window.setTimeout(()=>show(''),1500)}
  catch{show('Select the text and choose Copy.')}
 }}>Copy</button><small role="status">{feedback}</small></span>
}

const samples=[
 ['Standard Yoruba','Ilé ìkàwé yóò ṣí ní aago mẹ́jọ àárọ̀.','The library will open at eight in the morning.','Notice','A time and a place are the point of the notice. Short, conventional wording gives little evidence about how someone composed it.'],
 ['With tone marks','Mo fi ọkọ́ sí ẹ̀gbẹ́ igi náà.','I put the hoe beside the tree.','Personal account','The final high tone identifies the tool. Mentioning a tree helps a reader picture the scene, but cannot establish whether the event happened.'],
 ['Without tone marks','Mo fi ọkọ si ẹgbẹ igi naa.','I put the hoe beside the tree.','Phone message','This is the preceding example with tone marks omitted. The dots stay. A reader who sees only this message may need to ask what the writer left there.'],
 ['Yoruba and English','Jọ̀wọ́, tẹ “Submit” lẹ́yìn tí o bá ti parí.','Please click “Submit” when you finish.','Online application','An exact interface label sits inside a Yoruba instruction. A change of language here makes the instruction easier to follow.'],
 ['Proverbs','Bàbá mi máa ń sọ pé, “Orí iṣẹ́ laago ńkú lé.”','My father often said, “A clock dies on the job.”','Recalled advice','A familiar saying carries the father’s voice. The narrator’s introduction is invented. Compare the saying with the collection cited below before interpreting a match.'],
 ['Academic Yoruba','A fi ìdáhùn àwọn akẹ́kọ̀ọ́ méjì wé ara wọn.','We compared the answers of two students.','Research methods','The sentence describes a comparison without reporting a finding. Ask which features the researchers compared and where they recorded the answers.'],
 ['Conversation','Ṣé o ti dé? Mo ṣì wà ní ọjà.','Have you arrived? I’m still at the market.','Conversation','The speakers know the meeting point. A reader outside the conversation may mistake shared knowledge for missing detail.'],
 ['Storytelling','Nígbà tí ìlù dákẹ́, gbogbo wa yíjú sí ẹnu ọ̀nà.','When the drum fell silent, we all turned towards the doorway.','Opening scene','The sound stops before the narrator tells us what the group saw. That delay creates suspense. Neither vividness nor suspense establishes authorship.']
];

export function Writing(){
 const [current,select]=useState(0);
 const bar=useRef<HTMLDivElement>(null);
 return <section id="examples">
 <div className="al-label">Writing workshop</div><h2>Explore Yoruba writing examples</h2>
 <p>Compare a library notice, a classroom report and a scene told aloud. These AI-drafted teaching examples and English translations await native review. The proverb is traditional. Copying leaves the checker untouched.</p>
 <div className="yo-controls" ref={bar} role="tablist" aria-label="Writing examples">{samples.map(([name],i)=>
 <button key={name} type="button" role="tab" id={'writing-'+i} aria-selected={current===i} aria-controls={'sample-'+i} tabIndex={current===i?0:-1}
 onClick={()=>select(i)} onKeyDown={e=>{
 const n=samples.length;
 const next=({ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n,Home:0,End:n-1} as Record<string,number>)[e.key];
 if(next!==undefined){e.preventDefault();select(next);bar.current?.querySelectorAll('button')[next].focus()}
 }}>{name}</button>)}</div>
 {samples.map(([name,yo,en,context,note],i)=><div key={name} hidden={current!==i} className="yo-example" tabIndex={0} role="tabpanel" id={'sample-'+i} aria-labelledby={'writing-'+i}>
 <div className="yo-row"><b>{context}</b><Copy value={yo} label={name+' example'}/></div>
 <p lang="yo">{yo}</p><p><i>{en}</i></p><p>{note}</p></div>)}
 </section>
}

const meanings=[
 ['ọ','ọ','Husband','Mid · mid','ọkọ mi','my husband'],
 ['ọ','ọ̀','Vehicle','Mid · low','ọkọ̀ akérò','passenger vehicle'],
 ['ọ','ọ́','Hoe','Mid · high','ọkọ́ àgbẹ̀','a farmer’s hoe'],
 ['ọ̀','ọ̀','Spear','Low · low','ọ̀kọ̀ ọdẹ','a hunter’s spear']
];
export function ToneLab(){
 const [marked,choose]=useState(true);
 return <section id="tones">
 <div className="al-label">Try a listening distinction on the page</div><h2>One spelling, four readings</h2>
 <p>Yoruba has three basic tone levels. Read the lines as relative pitch. An acute accent signals a high tone, a grave accent signals a low tone and a mid tone usually has no accent.</p>
 <figure className="yo-pitch">{['High','Mid','Low'].map((name,i)=><div key={name}>
 <strong lang="yo">{['á','a','à'][i]}</strong><svg width="94" height="50" viewBox="0 0 94 50" aria-hidden="true">
 {[9,25,41].map((y,j)=><path key={y} d={'M5 '+y+'H89'} stroke={i===j?'#146553':'#a8bdbb'} strokeWidth={i===j?6:1} strokeLinecap="round"/>)}</svg>
 <b>{name}</b></div>)}</figure>
 <div className="yo-controls" role="group" aria-label="Show example tones">
 <button type="button" aria-pressed={marked} onClick={()=>choose(true)}>With tone marks</button>
 <button type="button" aria-pressed={!marked} onClick={()=>choose(false)}>Without tone marks</button></div>
 <p role="status">{marked?'Highlighted vowels carry the accents that will disappear.':'All four now read ọkọ. Highlighted vowels have lost an accent. The dots below remain.'}</p>
 <div className="yo-readings">{meanings.map(([a,b,gloss,pitch,phrase,translation])=><div key={gloss}>
 <div className="yo-row"><strong lang="yo"><span className={a==='ọ'?'':'yo-diff'}>{marked?a:'ọ'}</span>k<span className={b==='ọ'?'':'yo-diff'}>{marked?b:'ọ'}</span></strong><Copy value={marked?a+'k'+b:'ọkọ'} label={gloss+' spelling'}/></div>
 <b>{gloss}</b><small>{pitch}</small><p><span lang="yo">{phrase}</span> · {translation}</p></div>)}</div>
 <p>The phrases keep their tones as a key. A message about a farm may suggest a hoe, but a farmer can also be waiting for a vehicle. Ask which reading fits the whole sentence. This exercise switches between prepared examples only.</p>
 </section>
}

const letters=[
 ['ẹ','Ẹ','ẹṣin','horse','Open e'],['ọ','Ọ','ọmọ','child','Open o'],['ṣ','Ṣ','iṣẹ́','work','Like English sh'],
 ['á','Á','bàbá','father','High a'],['à','À','àpò','bag','Low a'],['ẹ́','Ẹ́','lẹ́tà','letter','High open e'],
 ['ẹ̀','Ẹ̀','ẹ̀kọ́','lesson','Low open e'],['ọ́','Ọ́','ọwọ́','hand','High open o'],['ọ̀','Ọ̀','ọ̀nà','road','Low open o']
];
export function Alphabet(){
 const [upper,change]=useState(false);
 return <section id="letters"><h2>Yoruba alphabet and character guide</h2>
 <p lang="yo" className="yo-alphabet">A B D E Ẹ F G GB H I J K L M N O Ọ P R S Ṣ T U W Y</p>
 <p>The seven oral vowels are <span lang="yo">a, e, ẹ, i, o, ọ, u</span>. The tongue is lower for <span lang="yo">ẹ</span> than for e, and for <span lang="yo">ọ</span> than for o. The letter s has the sound at the beginning of “see”, while <span lang="yo">ṣ</span> is closer to the beginning of “she”. Dropping an underdot can change the sound even when tone stays the same.</p>
 <div className="yo-controls" role="group" aria-label="Character case"><button type="button" aria-pressed={!upper} onClick={()=>change(false)}>Lowercase</button><button type="button" aria-pressed={upper} onClick={()=>change(true)}>Uppercase</button></div>
 <div className="yo-letters">{letters.map(([lo,hi,word,en,hint])=><div key={lo}>
 <div className="yo-row"><strong lang="yo">{upper?hi:lo}</strong><Copy value={upper?hi:lo} label={upper?hi:lo}/></div>
 <small>{hint} · <span lang="yo">{upper?lo:hi}</span></small><p><span lang="yo">{word}</span> · {en}</p></div>)}</div>
 <h3>When two visible letters make one sound</h3>
 <p>In <span lang="yo">gbà</span> (accept), the lips and the back of the tongue close together. The digraph gb represents a single consonant. In <span lang="yo">ẹṣin</span>, the final n signals a nasal vowel. A nasal can also carry a tone of its own, as in <span lang="yo">ń</span> in <span lang="yo">ó ń lọ</span> (he or she is going).</p>
 <p>In Unicode, <span lang="yo">ọ́</span> can be written with a dotted o followed by a combining acute accent. A cursor may move across several code points in what looks like one letter. If a mark seems detached after a paste, check the original on a second display before deciding it was missing.</p>
 </section>
}

const notes:Record<string,string>={
 Oyo:'In Ọ̀yọ́ and Ibadan, a broadcaster may read a prepared introduction and then answer callers more informally. Record the change of setting before comparing vocabulary.',
 Ogun:'Ìjẹ̀bú and Ègbá are distinct regional traditions. A school editor in Abeokuta may retain a speaker’s wording in dialogue but use Standard Yoruba in the surrounding explanation.',
 Osun:'An interview recorded in Ilé-Ifẹ̀ can include speakers from Ìjẹ̀ṣà communities. Ask who supplied each expression. The recording location alone cannot answer that question.',
 Lagos:'A Lagos radio advert can move between Yoruba and English within seconds. Product names and slogans often keep the wording selected for a national campaign.',
 Ekiti:'An Èkìtì folktale may be transcribed first for family members and later for pupils elsewhere. Compare the local words with the glosses the editor added for those pupils.',
 Ondo:'Ondo, Ọ̀wọ̀, Akoko and coastal Ìlàjẹ communities offer different settings for collecting speech. Avoid assigning every voice in the state a single label. Record how speakers name their own variety.',
 Kwara:'Ìgbómìnà communities extend across administrative boundaries. Preserve the locality and the speaker’s account of a word rather than treating a state name as its definition.',
 Kogi:'Some communities in western Kogi speak Yoruba varieties. In multilingual interviews, note who interpreted the questions and which language the participant chose to answer in.',
 Benin:'Kétu is one point of reference for Yoruba in Benin. French administrative terms may remain in an otherwise Yoruba document. Compare names with their local spellings.',
 Togo:'The University of Georgia overview includes Ana and Itsa in its discussion of Togo. Check the community’s preferred names before adapting a school text for another audience.'
};
export function Regions(){
 const [active,set]=useState('Oyo');
 return <section id="dialects"><h2>Yoruba dialects across borders</h2>
 <p>Explore eight Nigerian states and two neighbouring countries. The shapes show administrative areas, not the boundaries of a speech community. Select a place for a reading question. Every note is also available below.</p>
 <div className="yo-map"><svg viewBox="0 0 550 475" role="group" aria-label="Explore Yoruba-speaking regions">
 {Object.entries(areas).map(([name,[d,x,y]],i)=><g key={name} role="button" tabIndex={0} aria-label={name} aria-pressed={name===active} onClick={()=>set(name)} onKeyDown={e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();set(name)}}}>
 <path d={String(d)} fill={active===name?'#363596':i%2?'#b3e7de':'#cbddf6'} stroke="white" strokeWidth="2"/>
 <text x={x} y={name==='Lagos'?413:y} textAnchor="middle" fontSize="14" fontWeight="700" fill={name===active&&name!=='Lagos'?'white':'#122349'}>{name}</text></g>)}
 </svg><div><div className="yo-controls">{Object.keys(notes).map(name=><button type="button" key={name} aria-pressed={active===name} onClick={()=>set(name)}>{name}</button>)}</div>
 <p role="status"><b>{active}</b> · {notes[active]}</p></div></div>
 <small>Simplified QGIS world map outlines. See the <a href="https://africa.uga.edu/Yoruba/yorubalanguage.html">University of Georgia language overview</a>. The selection has no effect on analysis.</small>
 <details className="yo-all"><summary>Read all regional notes as text</summary>{Object.entries(notes).map(([place,note])=><p key={place}><b>{place}</b> · {note}</p>)}</details>
 <h3>Standard Yoruba and regional voices</h3>
 <p>Standard Yoruba gives schools and publishers a common written form. A speaker can use it in an essay and another variety in conversation. Regional differences can involve pronunciation, vocabulary and grammar. A transcription may preserve a local word but represent its pronunciation with standard spelling. Ask which convention the transcriber followed.</p>
 <p>In diaspora communities, family recordings, songs and printed lesson materials may preserve expressions from different periods. A heritage learner in London or a family documenting traditions in the Caribbean may consult several generations about a name. Keep their explanations alongside the final spelling.</p>
 </section>
}
