import {Writing,Clicks,Grammar,Classes,Compare,Dictionary,Regions} from './Tools';
import {faq} from './faq';
import {sources} from './sources';
import Native from './Native';

export default function Guide(){
 return <article className="al-guide al-block">
 <h2>What is a Zulu AI detector?</h2>
 <p>A Zulu AI detector is a tool for reviewing isiZulu text for patterns associated with generated writing. This page uses a general checker. A highlight can help you choose a sentence to discuss, but it cannot tell you who wrote it or how a particular word was pronounced.</p>
 <div className="al-box"><h3>Three questions to bring to a review</h3>
 <ul><li>What did the writer receive in the assignment, form or interview?</li><li>Which repeated letters are doing grammatical work?</li><li>Can you trace a change from the writer’s first notes to the final version?</li></ul>
 <a href="#examples">Explore Zulu Writing Examples</a> · <a href="#dictionary">Explore the isiZulu Dictionary</a></div>
 <section id="how"><h2>How to check Zulu text for AI</h2>
 <div className="zu-pair">{[
 ['Keep a working copy','Save the original and select a connected passage you have permission to share. Remove personal details from the review copy.'],
 ['Check the wording','Paste the text or upload a supported document. Preserve whole words, local names, quoted speech and changes of language.'],
 ['Choose Analyze Text','Read the minimum and allowance shown in the form. The study exercises below never start an analysis or use a credit.'],
 ['Follow one highlight','Read the paragraph aloud. Compare it with the brief and an earlier version. Record a question you can ask the writer.']
 ].map(([name,note],i)=><div key={name}><b className="al-label">0{i+1} · {name}</b><p>{note}</p></div>)}</div>
 <a className="al-action" href="#check">Check Zulu Text for AI</a></section>
 <Writing/>
 <h2>Zulu and isiZulu refer to the same language</h2>
 <p>A library catalogue in English may list a collection under Zulu. A reader asking for a book written in the language might say <span lang="zu">“Ngicela incwadi ebhalwe ngesiZulu.”</span> The name isiZulu refers to the language. Compare <span lang="zu">umZulu</span> for one person and <span lang="zu">amaZulu</span> for the people. The opening letters tell the reader what kind of reference to expect.</p>
 <p>IsiZulu belongs to the Nguni group of languages. It uses Latin letters, sometimes in combinations that mean something quite different to a reader familiar only with English. A reviewer looking at <span lang="zu">ixoxo</span> for the first time might wonder whether a typist repeated two letters accidentally. The word means frog. Both x letters belong there.</p>
 <Clicks/>
 <h3>From a click letter to a whole word</h3>
 <p>Look at the first letter in <span lang="zu">cela</span>, then find it inside <span lang="zu">ngicela</span>. The request in <span lang="zu">“Ngicela amanzi”</span> means “May I have some water?” A reader who treats the c as an unfamiliar English spelling could miss an ordinary request. Some phonetic descriptions call the q release palato-alveolar. The chart uses the shorter label alveolar for the same teaching contrast.</p>
 <p>The letters next to a click matter too. Compare plain c with ch, gc and nc. The added letters distinguish types of click, not extra syllables. Other combinations also occur, including ngx in <span lang="zu">ingxoxo</span>, a conversation. These drawings show the approximate front or side release. They cannot demonstrate timing or replace listening to a speaker.</p>
 <Grammar/>
 <h3>When does the marker ya appear?</h3>
 <p><span lang="zu">Ngiyafunda.</span> This can be a complete answer to someone asking what you are doing. Now name the book in a neutral statement. <span lang="zu">Ngifunda incwadi.</span> The second example has no ya. Both can describe reading happening now. Linguists call the first form disjoint and the second conjoint. What follows the verb and how the speaker groups the information matter. Treating ya as a universal translation of “am” would give you the wrong prediction.</p>
 <Classes/>
 <p>Try the chair example. Read the first word in each line, then cover it and look at the remaining words. You can still find clues to the number of chairs. Agreement carries information across the phrase. Repetition introduced by that agreement cannot establish whether the sentence came from a person or a model.</p>
 <Compare/><Dictionary/>
 <h2>How AI detection works for isiZulu writing</h2>
 <p>A general checker can accept text even when its language inventory has no entry for that language. This <a href="/detector">AI text detector</a> has multilingual processing, including checks for changes of language. We found no dedicated isiZulu identification or scoring profile. An English phrase inside a longer isiZulu document may give a tool a more familiar signal than the surrounding writing. Do not rely on it to label each passage correctly.</p>
 <p>Some detection research examines predictability. A model might find it easy to anticipate the end of a familiar greeting. A reader might do the same because the greeting belongs to a social routine. Neither observation explains who chose it. For a fuller account of the research concepts, see <a href="/guides/how-ai-detection-works">how AI detection works</a>.</p>
 <h3>Why a short word count can carry a long message</h3>
 <div className="zu-pair"><div><b>One written word</b><p lang="zu">Ngiyakuthanda.</p>The subject, object and action appear together.</div><div><b>Three English words</b><p>I love you.</p>The subject and object stand on either side of the verb.</div></div>
 <p>The form counts units separated by whitespace. An isiZulu passage and an English version of the same story can therefore reach the minimum at different points. If a passage is too short, choose a longer section written by the same person. Leave the words intact. Inserting spaces to imitate the chart creates a document the writer never produced.</p>
 <p>This matters in interviews too. A one-word reply may refer back to a person, a time and a plan already established in the question. Keep the speaker labels and read both turns together. If two speakers are being reviewed for different reasons, keep their contributions distinguishable.</p>
 <Regions/>
 <h3>Household language and writing choices</h3>
 <p>Statistics South Africa’s 2022 census reported isiZulu as the language spoken most often at home for 24.4% of people aged one year and older nationally. That question concerns household use. It does not tell us which language an individual uses to submit coursework, report a story or reply to a customer. See the census release under <a href="#research">research references</a> for the wording and provincial breakdown.</p>
 <p>A family in KwaZulu-Natal may tell a story in isiZulu, while a relative abroad writes an English introduction for an audience that includes younger children. In Gauteng, a student may hear a lecture in English and discuss it in isiZulu. Ask who chose the wording in the version you are checking. A city name is no substitute for that history.</p>
 <h2>Code-switching, slang and quotation</h2>
 <div className="zu-parts"><div><small>Instruction</small><b lang="zu">Chofoza</b>Click</div><div><small>Screen label</small><b>Save</b>Keep the label</div><div><small>Time</small><b lang="zu">manje</b>now</div></div>
 <p>If the button on the screen says “Save”, a trainer has a practical reason to retain that word. Other switches can mark a quotation, shared joke or change of audience. For slang, ask what the expression means to this group now. A dictionary may record an older meaning, and another speaker in the same city may use it differently.</p>
 <h3>Zulu, Xhosa and South African multilingual documents</h3>
 <p>IsiZulu and isiXhosa both use click spellings. Seeing a q in a surname cannot tell you which language surrounds it. Both languages also share features with siSwati and isiNdebele. A familiar prefix may help a reader ask a better question, but it cannot assign a paragraph to a language with certainty.</p>
 <div className="zu-pair">{[
 ['isiZulu, isiXhosa, siSwati and isiNdebele','For related Nguni languages, confirm vocabulary and agreement with a reader of the actual variety.'],
 ['Sesotho, Setswana and Sepedi','Keep each version of a public notice separate. Word spacing can differ from the conventions in isiZulu.'],
 ['Xitsonga and Tshivenda','Check the language of the interview before comparing a quoted phrase with a translated summary.'],
 ['Afrikaans and English','An institution’s name or a course title may need to stay exactly as supplied.'],
 ['South African Sign Language','A written caption is a translation or transcript. This text tool cannot assess a signed performance.']
 ].map(([label,note])=><div key={label}><b>{label}</b><p>{note}</p></div>)}</div>
 <h2>What can a human draft and an AI example tell us?</h2>
 <p>Suppose the assignment is to describe a power cut during a family meal. A student and a model could both start with the lights going out. Instead of comparing how dramatic the opening sounds, follow one detail through the versions.</p>
 <div className="zu-pair"><div><b>Human drafting evidence</b><p>Ask for the writer’s first list of sounds and actions. Which detail moved to the opening line? What did they leave out, and why?</p></div>
 <div><b>AI-drafted illustration</b><p lang="zu">Kwacima ugesi. Ngezwa ukhezo lushaya phansi, kwase kuhleka umfowethu.</p>The power went out. I heard a spoon hit the floor, then my brother laughed.</div></div>
 <p>The spoon makes the scene specific even though it was generated for this exercise. There is no authenticated student submission on display. With permission, compare the writer’s own notes and revisions. Do not require a student to reveal private family details to make a story sound convincing.</p>
 <h2>Izaga, izisho and izibongo</h2>
 <figure className="al-box"><svg width="240" viewBox="0 0 240 90" role="img" aria-label="Two hands reaching towards each other beneath three drops of water">
 <path d="M5 49H44L77 60L96 51Q110 45 116 58L86 81H51L5 70Z" fill="#176a65"/>
 <path d="M235 49H196L163 60L144 51Q130 45 124 58L154 81H189L235 70Z" fill="#354598"/>
 {[91,120,149].map((x,i)=><path key={x} transform={'translate('+x+' '+(i===1?14:0)+')'} d="M0 2Q-17 25 0 27Q17 25 0 2" fill="#307fb3"/>)}</svg>
 <figcaption lang="zu">Izandla ziyagezana.</figcaption></figure>
 <p>Hands wash each other. A neighbour might say this when returning a favour. In a school story the same proverb can explain why two children share their notes. The saying is familiar, while the reason for using it belongs to the scene. Contrast an idiom such as <span lang="zu">ukushaya amanzi</span>, which can express the failure of a plan inside a larger sentence.</p>
 <p>In praise poetry, listen for the returning address. Each repetition can introduce another deed or image. A transcript may also include a response from listeners. Mark the response separately and look for a recording or performance notes where permission allows. The written line cannot preserve every pause or change in delivery.</p>
 <h2>Writing in isiZulu with ChatGPT, Gemini or Claude</h2>
 <p>These tools can produce isiZulu drafts. Ask a reader to check who is being addressed and whether a change from singular to plural has been carried through the sentence. For a factual report, compare each name and date against a primary source. A fluent sentence can still describe an event that never happened. The checker cannot identify a particular generator from the wording alone.</p>
 <h2>For South African students and teachers</h2>
 <p><strong>A student should have a fair chance to explain their work.</strong> A score is only supporting information. Start with the assignment rules and ask what kinds of help were permitted.</p>
 <ol><li><b>Identify the shared text.</b> Set aside the question, prescribed opening, school motto and passages everyone had to quote.</li>
 <li><b>Ask about a choice.</b> Why did the writer replace the narrator’s description with a line of dialogue? Give them time to find their notes.</li>
 <li><b>Compare versions.</b> Handwritten plans and a marked-up printout may document a change just as well as a digital revision history.</li></ol>
 <p>See <a href="/guides/how-to-prove-you-wrote-an-essay-without-ai">how to prove you wrote an essay</a> and the guide to <a href="/guides/why-was-my-essay-flagged-as-ai">AI detection false positives</a>. A learner who translated their own notes should be able to describe that step separately from any automated assistance.</p>
 <h2>Newsrooms, translation and PDF documents</h2>
 <p>Keep the recording, transcription, translation and publication draft distinct. A reporter may translate an interview while an editor writes the headline. Ask the translator how they handled a proverb and who approved the final quotation. Use <a href="/citation-verifier">citation verification</a> to investigate references and read the original document before publishing. Keep confidential sources out of the checker.</p>
 <p>A translated passage can be flagged. A terminology list may require the same words throughout a safety notice. Compare the wording with the original instructions before asking an editor to vary it. A repeated technical term may be there to keep the meaning consistent.</p>
 <h3>Before checking a PDF</h3>
 <p>Copy a long word from the end of a line into a plain text editor. Did a line break split the word? Is a page number embedded in the next sentence? For an image-only scan, obtain a reliable transcription. Review names and quotations against the image. Successful upload alone does not confirm that the text was extracted correctly.</p>
 <section id="accuracy"><h2>Bias, accuracy and reading the results</h2>
 <p>We have no independent isiZulu-specific performance figure for this checker. A useful evaluation would include verified human drafts, generated writing and edited translations from comparable settings. It would count human passages flagged in error separately from missed generated passages. MULTITuDE, a multilingual study linked below, does not include isiZulu. It cannot supply a percentage for this page.</p>
 <p>Consider whose writing the comparison represents. A collection of formal reports may tell us little about a learner’s dialogue or praise poem. Check whether a concern still makes sense when you account for the intended audience and what the assignment required.</p>
 <h3>What if the two views disagree?</h3>
 <p>Read the line that drew attention in High-Sensitivity alongside its context in Balanced. Both views use the same submission. They are not independent witnesses. If neither flags a passage, continue to verify the facts and citations. Read more about <a href="/research">AI detection research</a>.</p></section>
 <h2>AI detection and plagiarism review</h2>
 <div className="zu-pair"><div><a href="/">AI detector</a><p>Which writing patterns warrant discussion with the writer?</p></div><div><a href="/plagiarism-checker">Plagiarism checker</a><p>Which words overlap with a source, and is that source credited?</p></div></div>
 <p>Keep the original before using a <a href="/grammar-checker">grammar checker</a> or <a href="/ai-summarizer">AI summarizer</a>. Confirm language availability and permission first. An edited summary is a separate piece of writing.</p>
 <Native/>
 <section id="faq"><h2>isiZulu AI checker FAQs</h2>{faq.map(([q,a],i)=><details key={q}><summary>{q}</summary><p>{a}</p>{i===32&&<a href="/privacy">Privacy policy</a>}</details>)}</section>
 <section id="research"><h2>Language and research references</h2>
 <p>The isiZulu guide, examples and translations are drafts awaiting fluent editorial review. These references inform the explanations. No endorsement is implied.</p>
 <ul>{sources.map(([org,title,note,url])=><li key={url}><a href={url}>{title}</a> · {org}<p>{note}</p></li>)}</ul></section>
 <h2>Related African language guides</h2>
 <p>Start with the <a href="/african-language-ai-detector">African language AI detector</a> directory. Compare singular and plural sentences in the <a href="/xhosa-ai-detector">Xhosa AI detector</a>. Compare word structure in the <a href="/swahili-ai-detector">Swahili AI detector</a> guide or scripts in the <a href="/amharic-ai-detector">Amharic AI detector</a> guide. Other resources cover the <a href="/igbo-ai-detector">Igbo AI detector</a>, <a href="/yoruba-ai-detector">Yoruba AI detector</a>, <a href="/hausa-ai-detector">Hausa AI detector</a> and <a href="/pidgin-ai-detector">Nigerian Pidgin AI detector</a>. Compare Southern African compounds in the <a href="/afrikaans-ai-detector">Afrikaans AI detector</a>.</p>
 <div className="al-box"><h3>Ready to review your isiZulu draft?</h3><a href="#check" className="al-action">Try the Free isiZulu AI Detector</a></div>
 </article>
}
