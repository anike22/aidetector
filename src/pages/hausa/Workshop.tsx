import {useState,useRef} from 'react';
import areas from './areas.json';

function Copy({value}:{value:string}){
 const [message,set]=useState('');
 return <span className="ha-copy"><button type="button" aria-label={'Copy '+value} onClick={async()=>{
 try{await navigator.clipboard.writeText(value);set('Copied');window.setTimeout(()=>set(''),1400)}
 catch{set('Select the example to copy manually.')}
 }}>Copy</button><small role="status">{message}</small></span>
}

const samples=[
 ['Standard Hausa','School bulletin','Za a buɗe ɗakin karatu da ƙarfe takwas na safe.','The library will open at eight in the morning.','The future marker za and impersonal a let the writer announce an opening without naming a member of staff. Many notices share this structure.'],
 ['Hausa Boko','Travel diary','Mun isa Kano kafin magariba.','We reached Kano before sunset.','The capital K marks a place name here. A short line gives little evidence of how the writer assembled a longer account.'],
 ['Hausa Ajami','Archive caption','A gefen takardar akwai rubutun Ajami.','There is Ajami writing in the margin of the sheet.','This Boko caption describes a manuscript. Its author may be a librarian working centuries after the scribe. Compare the script sample below.'],
 ['Special characters','Market list','Na sayi ƙwai da ɗanyen tumatir.','I bought eggs and fresh tomatoes.','Look at the initial letters in ƙwai and ɗanyen. A keyboard substitution can make a careful writer look inconsistent.'],
 ['Informal Hausa','Phone message','Zan dawo anjima. Ka ajiye min kudi.','I’ll be back later. Set aside some money for me.','Here kudi represents kuɗi on a keyboard without ɗ. The spelling alone tells us little about the writer or the device.'],
 ['Hausa and English','Class group','Ku tura mini final draft kafin ƙarfe biyu.','Send me the final draft before two.','The English label identifies a version agreed on by the class. Keep it intact when tracing revisions.'],
 ['Hausa and Arabic','Reading circle','Malam ya buɗe littafi, ya fara karatu.','The teacher opened a book and began reading.','Littafi is a Hausa word of Arabic origin. Its presence gives no reason to reclassify the whole sentence as Arabic.'],
 ['Proverbs','Family conversation','Kaka ta ce, “Ruwa cikin cokali, ya ishi mai hankali wanka.”','Grandmother said, “Water in a spoon is enough for a wise person to bathe.”','The saying is traditional. The frame is invented. A match to the proverb collection below cannot identify who supplied the frame.'],
 ['Academic Hausa','Research summary','Mun kwatanta amsoshin ɗalibai daga makarantu biyu.','We compared the answers of students from two schools.','Ask how the answers were grouped. A description of a method does not tell you whether anyone carried it out.'],
 ['Storytelling','Opening scene','Da dare ya yi, sai kura ta ji ana kiran sunanta.','When night fell, the hyena heard someone calling her name.','The narrator delays naming the caller. Suspense works in oral tales and written fiction alike.']
];
export function Writing(){
 const [active,set]=useState(0);
 const bar=useRef<HTMLDivElement>(null);
 return <section id="examples"><div className="al-label">Reading workshop</div><h2>Explore Hausa writing examples</h2>
 <p>Choose a setting to compare wording and purpose. These AI-drafted examples and translations await native review. The quoted proverb has a separate source. Copy only takes the sample to your clipboard.</p>
 <div ref={bar} className="ha-controls" role="tablist" aria-label="Types of writing">{samples.map(([tab],i)=>
 <button type="button" role="tab" id={'tab-'+i} key={tab} aria-selected={active===i} aria-controls={'passage-'+i} tabIndex={active===i?0:-1} onClick={()=>set(i)} onKeyDown={e=>{
 const n=samples.length;
 const next=({Home:0,End:n-1,ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n} as Record<string,number>)[e.key];
 if(next!==undefined){e.preventDefault();set(next);bar.current?.querySelectorAll('button')[next].focus()}
 }}>{tab}</button>)}</div>
 {samples.map(([tab,context,text,meaning,lesson],i)=><div className="ha-example" role="tabpanel" tabIndex={0} key={tab} id={'passage-'+i} aria-labelledby={'tab-'+i} hidden={active!==i}>
 <div className="ha-row"><b>{context}</b><Copy value={text}/></div><p lang="ha-Latn">{text}</p><p><i>{meaning}</i></p>{lesson}</div>)}
 </section>
}

const cards=[
 ['Boko','Hausa','Left to right','Latin letters form a line beginning with H. Newspapers and school materials commonly use this spelling.'],
 ['Ajami','هَوْسَ','Right to left','Start at the right. The small signs above the joined letters belong to this particular printed version. Manuscript practice varies.']
];
export function Scripts(){
 const [mode,choose]=useState('Compare');
 return <section id="scripts"><div className="al-label">Two directions · One language</div><h2>Hausa Boko and Ajami</h2>
 <p>Follow the arrows to read the same language name, <b>Hausa</b>. This fixed example comes from <a href="https://research-karlsruhe.de/pubs/SLTU2012-Schlippe_Hausa_slides.pdf#page=6">Schlippe and colleagues, slide 6</a>. The controls only change this display.</p>
 <div className="ha-controls" role="group" aria-label="Script view">{['Compare','Boko','Ajami'].map(label=><button type="button" key={label} aria-pressed={mode===label} onClick={()=>choose(label)}>{label}</button>)}</div>
 <div className="ha-pair" aria-live="polite">{cards.map(([label,word,direction,detail],i)=><div key={label} hidden={mode!=='Compare'&&mode!==label}>
 <div className="ha-row"><b>{label}</b><Copy value={word}/></div>
 <section lang={i?'ha-Arab':'ha-Latn'} dir={i?'rtl':'ltr'}><bdi className={i?'sr-only':undefined} dir={i?'rtl':'ltr'}>{word}</bdi>
 {i===1&&<svg aria-hidden="true" height="54" width="98" viewBox="5.2 -125.2 301.9 168.0"><path fill="#155b50" d="M294.4 1.3C287.7 1.1 281.2 0.3 275.0 -1.2C268.8 -2.7 263.3 -4.7 258.6 -7.2C251.4 -3.3 242.6 -1.3 232.3 -1.3C231.5 -1.3 231.1 -1.7 231.1 -2.5L231.1 -18.2C231.1 -18.8 231.5 -19.0 232.3 -19.0C234.2 -19.2 236.1 -19.2 238.0 -19.2C239.8 -19.2 241.7 -19.2 243.6 -19.3C240.5 -23.4 238.9 -27.8 238.9 -32.4C238.9 -35.1 239.5 -38.0 240.6 -41.1C241.7 -44.2 243.2 -47.1 245.1 -49.9C247.0 -52.6 249.0 -54.8 251.2 -56.2L255.6 -71.8C263.8 -69.8 271.5 -66.1 278.6 -60.7C285.8 -55.2 291.4 -48.7 295.6 -41.1C299.9 -33.7 302.1 -26.2 302.1 -18.8C302.1 -16.4 301.4 -13.5 300.0 -9.8C298.6 -6.2 296.7 -2.4 294.4 1.3M259.8 -23.0C261.8 -24.0 263.4 -25.7 264.7 -28.1C266.0 -30.5 266.7 -33.1 266.7 -36.0C266.7 -38.4 265.9 -40.5 264.3 -42.4C262.7 -44.2 261.0 -45.1 259.2 -45.1C255.6 -45.1 252.4 -43.0 249.7 -38.8C249.2 -38.1 248.7 -37.1 248.2 -36.0C247.6 -34.9 247.1 -33.7 246.6 -32.5C248.5 -30.5 250.5 -28.7 252.7 -27.1C254.9 -25.5 257.3 -24.2 259.8 -23.0M293.7 -15.0C292.0 -19.5 290.2 -23.5 288.4 -27.0C286.6 -30.5 284.7 -33.6 282.6 -36.3C281.5 -37.9 280.3 -39.4 279.0 -40.6C277.7 -41.9 276.3 -43.1 274.9 -44.2C275.9 -41.6 276.4 -38.7 276.4 -35.5C276.4 -29.0 274.9 -23.4 271.8 -18.8C274.4 -18.1 277.5 -17.4 281.2 -16.8C284.9 -16.2 289.1 -15.6 293.7 -15.0M241.9 -104.5L242.7 -110.9C249.0 -113.0 254.3 -114.8 258.7 -116.3C263.1 -117.9 266.6 -119.2 269.1 -120.2L269.2 -118.5C269.2 -116.0 268.1 -114.2 265.8 -113.2C263.0 -111.9 259.6 -110.6 255.7 -109.1C251.7 -107.7 247.1 -106.2 241.9 -104.5M188.4 29.2C187.2 29.2 185.3 28.7 182.8 27.5C180.3 26.4 177.7 24.9 174.8 23.0C172.0 21.2 169.3 19.2 166.8 17.1L169.2 10.8C171.9 11.5 174.6 12.0 177.4 12.4C180.1 12.7 182.9 12.9 185.7 12.9C192.0 12.9 197.7 11.6 202.8 8.9C207.9 6.3 211.8 2.8 214.6 -1.5C210.3 -1.8 206.6 -2.1 203.5 -2.4C200.4 -2.7 197.9 -3.0 196.0 -3.5C184.5 -6.0 178.8 -12.8 178.8 -23.8C178.8 -29.3 179.8 -34.8 181.9 -40.1C184.0 -45.5 186.8 -49.8 190.2 -53.1C193.7 -56.4 197.1 -58.0 200.5 -58.0C204.6 -58.0 208.5 -56.2 212.2 -52.5C215.8 -48.8 218.8 -44.0 221.2 -38.1C222.3 -35.3 223.3 -32.3 224.0 -29.1C224.8 -25.9 225.3 -22.5 225.6 -19.0L233.7 -19.0C234.5 -19.0 234.9 -18.6 234.9 -17.8L234.9 -2.5C234.9 -1.7 234.5 -1.3 233.7 -1.3L224.4 -1.3C222.6 5.2 219.7 10.9 215.8 15.7C211.9 20.4 207.4 23.9 202.3 26.2C197.8 28.2 193.2 29.2 188.4 29.2M215.8 -19.2C213.7 -26.0 211.1 -31.2 207.8 -34.8C204.6 -38.4 201.0 -40.2 197.2 -40.2C195.3 -40.2 193.6 -39.7 192.0 -38.7C190.4 -37.7 189.1 -36.5 188.1 -35.1C187.2 -33.6 186.7 -32.0 186.7 -30.3C186.7 -24.8 191.6 -21.4 201.4 -20.1C203.7 -19.8 208.5 -19.5 215.8 -19.2M199.3 -88.5C197.1 -88.5 195.4 -89.3 194.0 -90.9C192.7 -92.5 192.0 -94.5 192.0 -96.9C192.0 -99.8 192.8 -102.2 194.3 -104.0C195.9 -105.9 197.6 -106.8 199.5 -106.8C201.5 -106.8 203.3 -105.9 204.9 -104.0C206.5 -102.2 207.3 -99.8 207.3 -96.9C207.3 -94.6 206.5 -92.6 204.8 -91.0C203.2 -89.3 201.3 -88.5 199.3 -88.5M199.5 -93.8C200.7 -93.8 201.8 -94.1 202.8 -94.8C203.8 -95.5 204.3 -96.2 204.3 -96.9C204.3 -97.8 203.7 -98.8 202.6 -99.8C201.4 -100.9 200.1 -101.4 198.8 -101.4C197.9 -101.4 197.1 -101.1 196.3 -100.4C195.4 -99.8 195.0 -98.9 195.0 -97.8C195.0 -96.9 195.3 -96.0 195.9 -95.1C196.5 -94.2 197.7 -93.8 199.5 -93.8M37.7 37.8C28.8 37.8 21.9 35.2 17.2 29.9C12.6 24.7 10.2 17.0 10.2 7.0C10.2 1.8 11.5 -5.4 14.0 -14.7L20.5 -13.0C19.2 -8.3 18.5 -4.3 18.5 -1.0C18.5 13.0 25.0 20.1 38.1 20.1C46.0 20.1 52.7 19.1 58.3 17.0C63.8 15.0 69.2 11.6 74.5 6.8C71.2 0.1 68.2 -5.6 65.6 -10.4C63.1 -15.3 61.8 -18.7 61.8 -20.7C61.8 -28.9 66.8 -35.5 77.0 -40.5C77.2 -38.6 77.5 -35.8 78.1 -32.2C78.7 -28.5 79.5 -24.0 80.5 -18.6C82.2 -18.4 83.8 -18.2 85.3 -18.1C86.8 -17.9 88.2 -17.8 89.5 -17.8C91.5 -17.8 93.1 -17.9 94.3 -18.1C95.5 -18.2 97.5 -18.7 100.2 -19.5C101.0 -20.9 102.3 -24.0 104.2 -28.8C105.1 -30.7 105.8 -32.6 106.5 -34.4C107.2 -36.1 107.9 -37.9 108.6 -39.8C109.6 -42.6 111.9 -44.0 115.5 -44.0C117.6 -44.0 119.5 -43.5 121.2 -42.5C120.5 -40.8 119.6 -38.3 118.5 -34.9C117.4 -31.5 116.1 -27.6 114.8 -23.2C118.5 -21.4 122.7 -19.9 127.2 -18.9C131.7 -17.9 136.9 -17.1 142.8 -16.5C141.8 -18.7 140.7 -20.9 139.6 -23.0C138.4 -25.2 137.3 -27.3 136.2 -29.5C135.0 -31.8 133.9 -34.0 133.0 -36.1C132.0 -38.1 131.5 -40.1 131.5 -42.1C131.5 -44.5 132.9 -47.2 135.6 -50.2C138.3 -53.1 141.5 -55.5 145.2 -57.5C145.9 -54.0 146.6 -50.6 147.2 -47.2C147.9 -43.8 148.5 -40.5 149.2 -37.2C150.8 -29.3 151.5 -24.0 151.5 -21.3C151.5 -19.7 151.2 -17.6 150.5 -15.0C149.9 -12.4 149.1 -9.7 148.1 -7.0C147.2 -4.2 146.2 -1.9 145.2 0.0C139.1 0.0 132.8 -0.7 126.4 -2.2C120.0 -3.6 114.3 -5.4 109.3 -7.7L107.7 -4.3C107.0 -3.1 104.8 -2.0 101.1 -1.2C99.2 -0.8 97.1 -0.5 94.9 -0.3C92.7 -0.1 90.3 0.0 87.8 0.0C86.9 0.0 86.1 -0.0 85.3 -0.1C84.4 -0.1 83.6 -0.2 82.8 -0.3L82.8 1.0C82.8 7.7 80.8 13.9 76.8 19.6C72.8 25.4 67.3 29.8 60.5 33.0C57.0 34.6 53.4 35.8 49.6 36.6C45.7 37.4 41.8 37.8 37.7 37.8M94.5 -80.8L95.2 -87.2C101.6 -89.2 106.9 -91.1 111.3 -92.6C115.7 -94.2 119.2 -95.5 121.7 -96.5L121.8 -94.8C121.8 -92.3 120.7 -90.5 118.4 -89.5C115.6 -88.2 112.2 -86.9 108.2 -85.4C104.3 -84.0 99.7 -82.4 94.5 -80.8"/></svg>}</section>
 <svg width="100%" height="24" viewBox="0 0 220 24" aria-hidden="true"><path d={i?'M214 12H6L17 2M6 12L17 22':'M6 12H214L203 2M214 12L203 22'} stroke={i?'#136454':'#383fac'} strokeWidth="3" fill="none"/></svg>
 <small>{direction}</small>{detail}</div>)}</div>
 <p className="al-box"><b>Ajami is here for reading practice.</b> We have no separate verification of Ajami detection. This page never converts your writing or sends these examples for analysis.</p>
 <h3>Reading a Hausa manuscript</h3>
 <p><a href="https://sites.bu.edu/nehajami/the-four-languages/hausa/">Boston University’s Ajami project</a> documents written Hausa in a modified Arabic script since at least the eighteenth century. Religious poetry helped it circulate. It also appears in correspondence and secular writing. Latin printing grew in the late nineteenth century. Both traditions continue.</p>
 <p>When examining a scan, distinguish the original hand, a later marginal note and a modern catalogue entry. Preserve the image and record who supplied the reading. In digital Ajami, letters can take different shapes according to their neighbours. Reversing characters manually can break a word even if it appears correct in one app.</p>
 </section>
}

const alphabet=[
 ['ɓ','Ɓ','b','ɓera','rat','B with hook · implosive'],
 ['ɗ','Ɗ','d','ɗaki','room','D with hook · implosive'],
 ['ƙ','Ƙ','k','ƙofa','door','K with hook · ejective'],
 ['ƴ','Ƴ','y','ƴaƴa','children','Hooked Y · Niger'],
 ["'y","'Y",'y',"'ya'ya",'children','Apostrophe and Y · Nigeria']
];
export function Letters(){
 const [upper,set]=useState(false);
 return <section id="letters"><div className="al-label">Copy a character</div><h2>Hausa alphabet and hooked letters</h2>
 <p>Compare each plain letter with the highlighted form. The hooks in <span lang="ha">ɓ, ɗ, ƙ</span> distinguish consonants. A reader encountering <span lang="ha">kofa</span> in a message may supply the intended <span lang="ha">ƙofa</span> from context.</p>
 <div className="ha-controls" role="group" aria-label="Character case">{['Lowercase','Uppercase'].map((s,i)=><button key={s} type="button" aria-pressed={upper===!!i} onClick={()=>set(!!i)}>{s}</button>)}</div>
 <div className="ha-letters">{alphabet.map(([lo,hi,plain,word,en,note])=><div key={lo}><div className="ha-row"><strong lang="ha">{upper?plain.toUpperCase():plain} <mark>{upper?hi:lo}</mark></strong><Copy value={upper?hi:lo}/></div>
 <small>{note}</small><span lang="ha">{word}</span> · {en}</div>)}</div>
 <p>For the same plural, compare <span lang="ha-NE">ƴaƴa</span> in Niger and <span lang="ha-NG">'ya'ya</span> in Nigeria. Both represent a glottalized sound. An apostrophe can also mark a glottal stop, as in <span lang="ha">ma'aikaci</span> (worker). Check the writer’s convention before changing punctuation. See <a href="https://aflang.humanities.ucla.edu/language-materials/chadic-languages/hausa/hausa-online-grammar/pronunciation-writing/hausa-writing/">UCLA’s Hausa writing guide</a>.</p>
 </section>
}

const notes:Record<string,string>={
 Kano:'Kananci has influenced the common written standard. Compare the spelling in a printed textbook with a caller’s pronunciation on a Kano programme.',
 Kaduna:'Zaria in Kaduna State is associated with Zazzaganci. A recording from Zazzau can preserve grammatical choices that an editor regularises for a national audience.',
 Katsina:'Katsinanci and the speech of Daura, often called Dauranci, are useful reminders that a state can contain more than one local tradition.',
 Sokoto:'Sakkwatanci belongs to the western area. Listen for zamna where a Kano speaker might say zauna, meaning sit down.',
 Kebbi:'For an interview recorded near a border market, ask which language the trader uses with customers and which one the interviewer used.',
 Zamfara:'Gusau lies in the western area described by UCLA. Compare a sung phrase with its printed version before correcting a difference.',
 Jigawa:'Hadejia provides a point of reference for eastern speech. Record the speaker’s locality separately from the station broadcasting the programme.',
 Bauchi:'Bausanci is associated with Bauchi. A school text can use standard spelling while the teacher gives a local explanation.',
 'Niger State':'This is a Nigerian state. In a multilingual classroom, ask whether Hausa was the language of instruction or the language chosen for an answer.',
 Plateau:'A news report from Jos can contain several languages. Identify any interpretation between a recorded interview and the Hausa broadcast.',
 Niger:'Hausa is a first language for many people here. Zinder is associated with Damagaranci and the Ader area with Aderanci. Note how an editor represents hooked y.',
 Ghana:'A trader may use Hausa with speakers from several language backgrounds. Ask which product names customers expect to hear in another language.',
 Cameroon:'In northern Cameroon, Hausa can serve as a common language in trade. Keep local names as the source supplied them.',
 Chad:'For a multilingual exchange, distinguish a quotation in Hausa from a reporter’s translation. The language of a headline cannot settle this.',
 Benin:'Ask a speaker near the Nigerian border whether a French administrative term is part of the quoted notice or an explanation added later.'
};
export function Regions(){
 const [active,set]=useState('Kano');
 const names=Object.keys(notes);
 return <section id="dialects"><div className="al-label">West and Central Africa</div><h2>Explore Hausa dialects and language use</h2>
 <p>Choose a number or place. The outlines show ten Nigerian states and five other countries. They mark places to explore, without assigning a dialect or a level of detector support to anyone living there.</p>
 <div className="ha-map"><svg viewBox="0 0 610 484" role="group" aria-label="Hausa regional reading notes">
 {Object.entries(areas).map(([name,[path,x,y]])=><g key={name} tabIndex={0} role="button" aria-label={name} aria-pressed={active===name} onClick={()=>set(name)} onKeyDown={e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();set(name)}}}>
 <path d={String(path)} fill={name===active?'#293783':names.indexOf(name)<10?'#90d7c6':'#d5e1f8'} stroke="white" strokeWidth="1.5"/>
 <text x={x} y={Number(y)+5} fill={name===active?'white':'#142458'} fontSize={names.indexOf(name)<10?14:21} fontWeight="700" textAnchor="middle">{names.indexOf(name)+1}</text></g>)}
 </svg><div><div className="ha-controls">{names.map((n,i)=><button key={n} type="button" aria-pressed={n===active} onClick={()=>set(n)}>{i+1} {n}</button>)}</div>
 <p role="status"><b>{active}</b> · {notes[active]}</p></div></div>
 <small>Generalised QGIS world map outlines. Regional comparisons draw on <a href="https://aflang.humanities.ucla.edu/language-materials/chadic-languages/hausa/hausa-language-variation-dialects/">UCLA’s dialect overview</a>. The numbered buttons give a larger target on phones.</small>
 <details><summary>Read all regional notes</summary>{names.map(n=><p key={n}><b>{n}</b> · {notes[n]}</p>)}</details>
 <h3>Standard Hausa and Kano</h3>
 <p>Many publishers follow a standard closely associated with Kano. A child can learn to write <span lang="ha">sauka</span> (descend) in school while hearing a different pronunciation at home. That ability to move between forms is an ordinary part of literacy.</p>
 <h3>Katsina, Sokoto and Zaria</h3>
 <p>UCLA groups Katsina with Maradi and Zinder for some comparisons. Northern and western speakers may say <span lang="ha">sabka</span> where a Kano text has <span lang="ha">sauka</span>. Around Zaria, the use of grammatical gender can differ even where pronunciation resembles Kano speech. One word rarely identifies a speaker’s background.</p>
 <h3>Hausa in Niger and across the region</h3>
 <p>Families on both sides of the Nigeria–Niger border speak Hausa at home. Elsewhere a person may learn it to travel, report news or conduct trade. Some families in those same places also speak it from childhood. Record the writer’s account of their language use instead of inferring fluency from an address.</p>
 </section>
}
