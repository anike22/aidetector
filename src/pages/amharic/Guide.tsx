import {Writing,Fidel,Punctuation,Grammar,Compare,Dictionary,Regions} from './Tools';
import {faq} from './faq';
import {sources} from './sources';
import Native from './Native';

export default function Guide(){
 return <article className="al-guide al-block">
 <h2>What is an Amharic AI detector?</h2>
 <p>An Amharic AI detector examines writing for patterns associated with AI-generated text. It can help a reader select sentences for closer review. The result needs context because an Ethiopic word divider, a translated quotation or a repeated classroom instruction can change what the software sees without changing who wrote the passage.</p>
 <div className="al-box"><h3>Before you interpret a result</h3>
 <ul><li>Read a copied line beside the original. Look for substitutions, lost spaces and headings mixed into the paragraph.</li>
 <li>Identify the language of the original draft. Latin spelling, English translation and Amharic in Ethiopic script present different evidence.</li>
 <li>Ask how the passage developed. Keep an outline, earlier version or interview record nearby.</li></ul>
 <a href="#examples">Explore Amharic Writing Examples</a> · <a href="#fidel">Explore the Amharic Fidel Chart</a> · <a href="#dictionary">Explore the Amharic Dictionary</a></div>
 <section id="how"><h2>How to check Amharic text for AI</h2>
 <div className="am-pair">{[
 ['Choose a passage','Use a connected section from one writer. Save a copy and remove confidential details from the version you plan to share.'],
 ['Check the letters','Paste the original or upload a supported file. Compare the first sentence and one line near the end. Keep the original punctuation.'],
 ['Select Analyze Text','Check the word count and allowance on the form. The language exercises below never send your document for analysis.'],
 ['Review the context','Read each highlighted line with its neighbours. Look for names, quotations, instructions or a change of speaker before drawing conclusions.']
 ].map(([name,note],i)=><div key={name}><b className="al-label">0{i+1} · {name}</b><p>{note}</p></div>)}</div>
 <a href="#check" className="al-action">Check Amharic Text for AI</a></section>
 <Writing/>
 <h2>Amharic and the Ethiopic writing system</h2>
 <p>Amharic, <span lang="am">አማርኛ</span>, is a Semitic language of Ethiopia. A person can speak Amharic, write a message in Latin letters and read a newspaper printed in Ethiopic. When asking someone to review that message, distinguish the language they used from the script they typed. That distinction matters especially for a family conversation that crosses borders and keyboards.</p>
 <p>Ethiopic runs from left to right. Many of its signs represent a consonant with a vowel. A change in the shape of the sign can change that vowel. Take the three letters in <span lang="am">ሰላም</span>. Find <span lang="am">ሰ</span> in the first column, <span lang="am">ላ</span> in the fourth and <span lang="am">ም</span> in the sixth. The final sign closes the word. Reading every chart label aloud as a separate syllable would give a misleading result.</p>
 <Fidel/><Punctuation/>
 <h3>Why the spaces in a copied document matter</h3>
 <div className="am-pair"><div><b>Ordinary space</b><p lang="am">አዲስ አበባ</p>Two units in the form’s word count.</div><div><b>Ethiopic wordspace</b><p lang="am">አዲስ፡አበባ</p>One unit when there is no additional whitespace.</div></div>
 <p>Both lines name Addis Ababa. The form counts runs of characters separated by whitespace. The visible sign U+1361 is punctuation. A manuscript transcribed with that divider can appear unusually short to the counter. Keep a faithful transcription. If the original does not meet the form’s minimum, use a longer connected passage where appropriate or review it manually.</p>
 <Grammar/><Compare/>
 <h3>How to use the Latin spellings</h3>
 <p>The comparison and dictionary use practical reading aids. Here sh represents <span lang="am">ሸ</span> in its family, ch represents <span lang="am">ቸ</span> and ny represents <span lang="am">ኘ</span>. The letters e and i approximate vowels in familiar spellings. An apostrophe can help separate parts of a spelling such as mets'haf. The examples do not preserve every sound or historical spelling distinction. Search the Latin spelling printed on a card or try its English meaning.</p>
 <p>For library records, a documented system such as the Library of Congress table distinguishes more written forms. Someone sending a message on a phone may omit vowels or punctuation. A translator has a different task again. They must decide whether <span lang="am">ሰላም</span> greets a friend or describes the peace a community hopes for. No automatic conversion takes place here.</p>
 <Dictionary/>
 <h2>How AI detection works for Amharic writing</h2>
 <p>The existing <a href="/detector">AI text detector</a> includes Amharic in its language identification inventory. That stage can use the script as a clue. The writing assessment uses general settings. There is no special scoring procedure for this page, and the educational chart never breaks up a submitted word.</p>
 <p>One question in detection research is how predictable a sequence seems to a model. Think of the closing line of a formal letter. Several people can produce a familiar closing without copying one another. In a bilingual handbook the same warning can also appear at the start of every exercise. Ask which words the writer was free to choose. The guide to <a href="/guides/how-ai-detection-works">how AI detection works</a> explains the background to pattern-based assessment.</p>
 <h3>Word formation and agreement</h3>
 <p>Compare <span lang="am">ጻፈ</span> and <span lang="am">ጻፈች</span>. A short change distinguishes “he wrote” from “she wrote”. An English translation supplies a separate pronoun. In <span lang="am">አልጻፈም</span>, “he did not write”, the beginning and ending work together to express negation. Neither a count of English words nor a count of Ethiopic letters measures how much work went into the sentence.</p>
 <p>Try the two book forms in the word explorer. The plural <span lang="am">መጻሕፍት</span> involves changes inside the word. A reader who looks only for a familiar plural suffix might miss it. In a bibliography, the same noun may recur because the writer is describing a collection. Look at its grammatical role before judging repetition.</p>
 <h3>Spelling choices and character substitutions</h3>
 <p>The series beginning with <span lang="am">ሰ</span> and <span lang="am">ሠ</span> can sound alike in contemporary Amharic while remaining distinct in Unicode. A search for one character may miss the other. When a printed name differs from a typed name, compare the spelling the person uses. Preserve the original in a quotation and document any editorial correction separately.</p>
 <Regions/>
 <h2>Amharic, Tigrinya and Geʽez</h2>
 <p>A person looking at a historical inscription and a modern explanatory sign may recognize letters in both. That does not make them the same language. The following are common writing conventions. They say nothing about how well a detector performs on any language.</p>
 <div className="am-pair">{[
 ['Amharic','Ethiopic','A contemporary article may contain quotations in other languages.'],
 ['Tigrinya','Ethiopic','Shared signs coexist with distinct vocabulary and grammar.'],
 ['Geʽez','Ethiopic','A classical text may appear alongside a modern commentary.'],
 ['Afaan Oromo','Latin · Qubee','A Latin-script line on a bilingual sign may be Oromo rather than English.'],
 ['Somali','Latin','A place name can appear within a sentence written under Somali spelling conventions.']
 ].map(([name,script,note])=><div key={name}><b>{name} · {script}</b><p>{note}</p></div>)}</div>
 <h3>Romanized Amharic and bilingual writing abroad</h3>
 <p>A student in Toronto may receive a voice message in Amharic, type a Latin-script reply and write an English summary for class. Those three records have different purposes. If a dispute concerns the summary, review the student’s choices when condensing the message. A score for the reply cannot stand in for that work.</p>
 <div className="am-pair"><div><b>Quoted interface label</b><p lang="am">“Submit” የሚለውን ይጫኑ።</p>Press the button labelled “Submit”.</div>
 <div><b>Instruction in translation</b><p lang="am">መልስዎን ይላኩ።</p>Send your answer.</div></div>
 <p>The first writer switches languages to match the screen. The second explains the goal. Before treating an English word as unexpected, look at the device, textbook or form that prompted it. Recognition of Latin-script Amharic has not been independently established for this checker.</p>
 <h2>Comparing human and generated Amharic writing</h2>
 <p>Imagine a class asked to describe a bus stop just after a storm. Everyone has the same photograph. The first three details a student records may also be the first three a model mentions. A useful comparison begins with the photograph and the writer’s notes.</p>
 <div className="am-pair"><div><b>Human drafting evidence</b><p>Ask for the original observation sheet. Which detail did the writer cross out, and what changed between the caption and the final paragraph?</p></div>
 <div><b>AI-drafted teaching example</b><p lang="am">ዝናቡ ካባራ በኋላ አንድ ቀይ ጃንጥላ በመቆሚያው ቀርቶ ነበር።</p>After the rain stopped, a red umbrella remained at the stop.</div></div>
 <p>The red umbrella shows how easily a generated line can include a concrete detail. No verified student passage is presented here. With permission, compare an actual writer’s drafts and ask whether the umbrella was in the photograph or added to the story.</p>
 <h3>Proverbs, poetry and Ethiopian literature</h3>
 <figure className="al-box"><svg width="245" viewBox="0 0 250 78" role="img" aria-label="Separate threads crossing and joining into a rope">{[0,1,2,3,4].map(i=><path key={i} d={'M5 '+(8+i*15)+' Q90 '+(10+i*14)+' 130 39 T245 '+(32+i*4)} fill="none" stroke={['#18487e','#087067','#985106','#5263ac','#21615c'][i]} strokeWidth="4"/>)}</svg>
 <figcaption lang="am">ድር ቢያብር አንበሳ ያስር።</figcaption></figure>
 <p>The saying imagines threads strong enough together to bind a lion. A speaker might encourage neighbours to repair a path or invite classmates to share a difficult task. The familiar line is only part of the message. Ask what the speaker hopes the listeners will do next.</p>
 <p>In Ethiopian poetic traditions, the image of wax and gold describes a surface reading and a deeper one. A literal translation can keep the image while losing an allusion. In a classroom discussion, ask two readers to explain the same line and identify the words behind their interpretations. A writing score cannot settle that debate.</p>
 <h2>Can ChatGPT, Gemini and Claude write Amharic?</h2>
 <p>These systems can produce Amharic drafts. Quality varies by request, model and topic. An invitation can sound polite and still give the wrong date. A summary can replace a speaker’s uncertainty with a confident claim. Check the details most likely to change what a reader does. A highlighted passage cannot identify which service, if any, the writer used.</p>
 <h2>Students and teachers reviewing an Amharic essay</h2>
 <p><strong>Give the writer an opportunity to explain their process.</strong> Treat the result as supporting information. A formal review should consider what was allowed, what the writer supplied and what evidence is missing.</p>
 <ol><li><b>Read the shared instructions.</b> Identify required definitions, quotations and headings before comparing submissions.</li>
 <li><b>Choose one revision.</b> Ask how an opening sentence changed when the student moved from notes to a complete paragraph.</li>
 <li><b>Accept different records.</b> A notebook, annotated reading or photographed draft may be the best evidence available to a student using a shared computer.</li></ol>
 <p>For practical steps, see <a href="/guides/how-to-prove-you-wrote-an-essay-without-ai">how to prove you wrote an essay</a> and the guide to <a href="/guides/why-was-my-essay-flagged-as-ai">AI detection false positives</a>.</p>
 <h2>Newsrooms, publishers and translated documents</h2>
 <p>For a report based on a radio interview, separate the recording, transcript, translated quotation and headline. Verify who supplied the English title of an institution. Ask the translator where a statement of possibility became a statement of fact. Compare the draft against the recording with a fluent reader and keep confidential source material out of online checkers.</p>
 <p>A glossary may require exactly the same phrase throughout a translation. Ask for the original and the agreed terminology before interpreting repetition. Use <a href="/citation-verifier">citation verification</a> to investigate a reference, then open the source and read the relevant page.</p>
 <h3>Checking an Amharic PDF before analysis</h3>
 <p>Try selecting one short phrase. Paste it into a plain text editor and compare each character with the visible page. A legacy font may draw Ethiopic letters while the underlying data contains unrelated characters. Changing the display font cannot recover a missing character mapping. Obtain a Unicode copy from the publisher where possible.</p>
 <p>If the page is an image, obtain an accurate transcription before checking. For two-column layouts, read across each column boundary and compare the first word of the next paragraph. A missing negative ending can reverse a claim. A successful upload by itself cannot verify extraction quality.</p>
 <section id="accuracy"><h2>Bias, accuracy and interpreting results</h2>
 <p>A meaningful Amharic evaluation would compare independently documented human writing, edited translations and generated material of similar length and genre. It would report false alarms separately from missed generated passages. The MULTITuDE study linked below does not include Amharic. A corpus tagged for grammar or questions grouped by topic cannot supply that missing evidence.</p>
 <p>We have no independent Amharic-specific figure to report. Take special care when writers share assignment templates or learned formal expressions. Give a reader familiar with the genre an opportunity to explain why a passage sounds conventional.</p>
 <h3>Reading Balanced and High-Sensitivity results</h3>
 <p>Start with the surrounding paragraph. If a line stands out in one view, look for borrowed wording, a fixed phrase or a change of register. The two views examine the same submission. Agreement between them is not independent corroboration. Even an unmarked passage still needs fact checking. Read more about <a href="/research">AI detection research</a>.</p></section>
 <h2>AI detection and plagiarism review</h2>
 <div className="am-pair"><div><a href="/">AI detector</a><p>Which passages warrant discussion about the drafting process?</p></div><div><a href="/plagiarism-checker">Plagiarism checker</a><p>Which phrases overlap with an earlier source, and are they properly attributed?</p></div></div>
 <p>Keep editorial changes separate. If using a <a href="/grammar-checker">grammar checker</a> or <a href="/ai-summarizer">AI summarizer</a>, check language availability and assignment rules. Save the original first. A summary is a separate document.</p>
 <Native/>
 <section id="faq"><h2>Amharic AI checker FAQs</h2>{faq.map(([q,a],i)=><details key={q}><summary>{q}</summary><p>{a}</p>{i===32&&<a href="/privacy">Privacy policy</a>}</details>)}</section>
 <section id="research"><h2>Language and research references</h2>
 <p>The Amharic guide, Latin spellings and teaching examples await fluent editorial review. These sources provide background on language and writing. No institutional endorsement is implied.</p>
 <ul>{sources.map(([org,title,note,url])=><li key={url}><a href={url}>{title}</a> · {org}<p>{note}</p></li>)}</ul></section>
 <h2>Related African language guides</h2>
 <p>Browse the <a href="/african-language-ai-detector">African language AI detector</a> directory. For another East African writing guide, see the <a href="/swahili-ai-detector">Swahili AI detector</a>. Other guides cover the <a href="/igbo-ai-detector">Igbo AI detector</a>, <a href="/yoruba-ai-detector">Yoruba AI detector</a>, <a href="/hausa-ai-detector">Hausa AI detector</a> and <a href="/pidgin-ai-detector">Nigerian Pidgin AI detector</a>. Explore the <a href="/zulu-ai-detector">Zulu AI detector</a> for isiZulu examples. For another Horn of Africa writing system, see the <a href="/somali-ai-detector">Somali AI detector</a>. Compare written and spoken forms in the <a href="/kinyarwanda-ai-detector">Kinyarwanda AI detector</a>. For Southern African compound words, try the <a href="/afrikaans-ai-detector">Afrikaans AI detector</a>.</p>
 <div className="al-box"><h3>Ready to review an Amharic draft?</h3><a href="#check" className="al-action">Try the Free Amharic AI Detector</a></div>
 </article>
}
