import {Writing,Compounds,Negation,Grammar,Marks,Compare,Dictionary,Regions} from './Tools';
import {faq} from './faq';
import {sources} from './sources';
import Native from './Native';

export default function Guide(){
 return <article className="al-guide al-block">
 <h2>What is an Afrikaans AI detector?</h2>
 <p>An Afrikaans AI detector reviews written Afrikaans for patterns associated with generated text. This checker can identify the language and highlight sentences for closer reading. A highlight gives you a passage to investigate. To understand how someone wrote it, compare their sources, notes and earlier drafts.</p>
 <div className="al-box"><h3>Three questions to keep beside your draft</h3>
 <ul><li>Which words did the assignment or the source already supply?</li><li>Did a translation, a quotation or a PDF export change the wording?</li><li>Can the writer explain a decision that shaped this particular sentence?</li></ul></div>
 <section id="how"><h2>How to check Afrikaans text for AI</h2>
 <div className="af-flow" aria-label="Review sequence"><b>01 · Save</b><b>02 · Inspect</b><b>03 · Check</b><b>04 · Trace</b></div>
 <ol><li><b>Choose a complete thought.</b> Save your original. Work on a copy you have permission to share. Remove identifying details and choose connected paragraphs that include the point and its supporting evidence.</li>
 <li><b>Read the input.</b> Paste the text or upload a supported file. The form asks for at least 20 words. Follow the current maximum it displays. Check quotation marks, paragraph breaks and words like <span lang="af">reën</span> before continuing.</li>
 <li><b>Select Analyze Text.</b> Compare the Balanced and High-Sensitivity readings. A change of setting gives another reading of the same evidence. It does not give you another witness.</li>
 <li><b>Trace a sentence.</b> Find the earliest draft in which it appears. Write down what changed and why. If the passage quotes a source, open the original before deciding whether anything needs correction.</li></ol></section>
 <Writing/>
 <h2>Why Afrikaans writing looks different across contexts</h2>
 <p>A delivery driver might write <span lang="af">Ek is nou daar</span> just before arriving. A manager copying the message into a report would need an actual time. The report might become longer and more formal even though both passages describe the same trip. Before comparing two samples, ask whether they were written for the same reader and purpose.</p>
 <p>Afrikaans is a West Germanic language with strong historical links to Dutch. Its development in Southern Africa involved contact among communities speaking many languages. Contemporary writing includes everything from a family message in a local variety to a formally edited science textbook. No single sample represents all those settings.</p>
 <h2>AI and KI mean the same thing here</h2>
 <div className="af-pair"><div><small>English</small><p>AI · artificial intelligence</p>Check a draft for AI writing.</div><div lang="af"><small>Afrikaans</small><p>KI · kunsmatige intelligensie</p>Toets ’n konsep vir tekens van KI-gebruik.</div></div>
 <p>A reader looking for an <span lang="af">Afrikaanse KI-toetser</span> may want to check authorship, spelling or factual claims. Start with the question you actually need to answer. For the spelling of a compound consult a dictionary. For the truth of a quotation find the recording. Only the question about possible generated writing belongs in the checker above.</p>
 <Compounds/>
 <p>Notice how <span lang="af">werksplek</span> carries an s between its parts. That s links the parts here. It need not mean that several people or several jobs are involved. In <span lang="af">see-eend</span> the hyphen helps the reader see where the vowels meet. Compare these with <span lang="af">skoolboek</span>, where the pieces join directly. Consult a current spelling reference before extending one pattern to an unfamiliar word.</p>
 <Negation/>
 <p>Imagine a notice that says <span lang="af">Die saal is nie vandag beskikbaar nie</span>. A person asking about tomorrow still needs an answer. Emphasising today can leave that possibility open. A word count shows two instances of <span lang="af">nie</span> but misses the distinction that matters to someone trying to make a booking.</p>
 <Grammar/>
 <p>The verb deserves special attention in an edited quotation. Moving the time to the front can push the subject behind the verb. A change from direct to indirect speech can place the verb at the end. When comparing a transcript with a polished report, mark the boundary of each clause before deciding which differences require explanation.</p>
 <Marks/>
 <p>A missing mark may come from a keyboard, an old file or the way a document was scanned. Compare the screen with the page the writer actually submitted. If you find a conversion error, save both versions. The character cards never replace letters in the checker.</p>
 <Compare/>
 <p>Related languages give a useful test of how much meaning survives translation. Ask a Dutch reader to describe whether the person in the example about lateness arrived on time. Compare that answer with the Afrikaans meaning. Shared spelling can hide a difference even when most of the sentence looks familiar.</p>
 <Dictionary/>
 <h2>How AI detection works for Afrikaans writing</h2>
 <p>The site identifies language using features that include common words. Afrikaans and Dutch have separate entries and share some vocabulary. A longer passage gives more context than a greeting. The existing checker uses its general scoring process for Afrikaans. You can read more about <a href="/guides/how-ai-detection-works">how AI detection works</a> or open the <a href="/detector">main text detector</a>.</p>
 <p>The form counts words separated by whitespace. For example, <span lang="af">die verkeerslig</span> has two space-separated words while “the traffic light” has three. Both point to one object. The coloured parts above explain word formation. They never feed new spaces, translations or spelling changes into your submitted text.</p>
 <h3>Why an Afrikaans passage can be difficult to interpret</h3>
 <p>In a class report every student might use the same apparatus list and headings. In a press release a council might require the official name of a programme on every page. Highlight those externally supplied passages on a separate copy. Then consider where the writer had genuine freedom, such as explaining an unexpected observation. That distinction makes a review more useful than simply counting flags.</p>
 <Regions/>
 <h2>South African and Namibian Afrikaans</h2>
 <p>Take a school letter written in Windhoek and one written in Stellenbosch. Both might use formal Standard Afrikaans. Their timetables, names of subjects and references to public institutions may differ. The name of a school can locate the letter without telling you where its writer grew up. Check local terms with the institution that issued the document.</p>
 <p>Families who live abroad may use Afrikaans at home while writing to schools or employers in English. If a child describes an Australian school activity in Afrikaans, the English name of the event may be the only label the family uses. Keep that label with the explanation rather than guessing at a regional origin.</p>
 <h3>Kaaps, Cape Afrikaans and Orange River Afrikaans</h3>
 <p>Kaaps appears in conversation, literature, journalism and publishing. A writer may deliberately represent a particular voice through spelling or rhythm. The broader label Cape Afrikaans does not settle how a speaker names their own language. Likewise, references to Orange River Afrikaans describe a linguistic history across communities. A river or a national border cannot assign a variety to an individual.</p>
 <p>For a quoted interview, listen to the recording with permission. Ask how the speaker wants their words represented. Preserve the original alongside any edited version. There is no dedicated Kaaps or Namibian scoring setting here. Invite a reader familiar with the variety to interpret a phrase that seems surprising.</p>
 <h3>Code-switching, slang and short messages</h3>
 <figure className="al-box"><p lang="af-ZA">Ek stuur die <mark lang="en">meeting link</mark> sodra die span gereed is.</p><figcaption>Afrikaans sentence · English interface label in gold</figcaption></figure>
 <p>The English words might repeat the actual button someone needs to find. In a transcript, keep them visible. In a formal instruction, a writer may prefer <span lang="af">skakel na die vergadering</span>. Both choices can serve a reader. A casual <span lang="af">lekker</span> after a plan is proposed might simply signal agreement. Read the previous message before interpreting the word as a comment on food.</p>
 <h2>Comparing human and AI writing without guessing</h2>
 <p>A genuine comparison needs an independently documented writing history. These two AI-drafted illustrations show how the same claim can change with the evidence. Neither is presented as a verified student submission.</p>
 <div className="af-pair"><div><b>Broad claim</b><p lang="af">Die nuwe leesprogram was ’n groot sukses.</p>What would count as success?</div><div><b>Checkable observation</b><p lang="af">Op die tweede Vrydag het ses kinders vir nog ’n boek gevra.</p>Can the organiser confirm six requests in the register?</div></div>
 <p>Both statements could be written by a person or generated. Specific numbers demand verification too. A writer who made the observation might explain why that Friday mattered or why they counted requests instead of loans. Preserve the answer alongside the draft.</p>
 <h3>Idioms, proverbs and poetry</h3>
 <figure className="al-box">
 <svg viewBox="0 0 320 96" role="img" aria-label="Three people sharing the weight of a crate" width="300" style={{maxWidth:'100%'}}>
 {[72,160,248].map((x,i)=><g key={x} transform={'translate('+x+' 0)'}><circle cy="13" r="11" fill="#1b3150"/><path d="M-17 74V43Q0 12 17 43V74" fill={['#228274','#494594','#bd6219'][i]}/><path d="M-14 39L-30 57V78M14 39L30 57V78" stroke="#1b3150" strokeWidth="6" fill="none" strokeLinecap="round"/></g>)}
 <rect x="33" y="60" width="254" height="23" rx="4" fill="#ffcf80" stroke="#673e14"/><path d="M42 72H278" stroke="#ae671a"/></svg>
 <figcaption lang="af">Baie hande maak ligte werk.</figcaption></figure>
 <p>In <span lang="af">die aap kom uit die mou</span>, the revelation of a secret matters more than the literal monkey and sleeve. A familiar saying such as <span lang="af">Baie hande maak ligte werk</span> can stand alone as advice. Look at who says it. A grandmother handing out chores might be making a joke, while a volunteer coordinator might be asking for help.</p>
 <p>In a poem, repeating a line can change its meaning. Read the first occurrence before and after the final stanza. Has the person being addressed changed? In a performance text, pause at the printed line breaks and then listen to the poet’s delivery if a recording is available. A sentence highlight cannot capture those editorial decisions.</p>
 <h2>Can ChatGPT, Gemini and Claude write Afrikaans?</h2>
 <p>These tools can produce Afrikaans passages. Fluency varies with the request and the task. Check the date of an event, the exact title of a book and the naturalness of an idiom separately. The same service may offer a plausible translation and an incorrect citation in one answer. A detector result cannot tell you which product someone used.</p>
 <h2>Reviewing assignments in South Africa and Namibia</h2>
 <div className="af-flow"><b>Read the brief</b><b>Hear the writer</b><b>Check drafts</b><b>Record reasons</b></div>
 <h3>For South African learners and teachers</h3>
 <p>Start with the assessment instructions. An <span lang="af">opstel</span> may have a prescribed opening or one of several required themes. A learner writing in a home language and another completing an additional-language exercise may have different objectives. Compare each piece with its rubric. Ask the learner to explain a choice of register, give a reason for a changed ending or show notes made before writing.</p>
 <h3>For Namibian students</h3>
 <p>Keep the language of the question separate from the language of your planning. If you prepare notes in Afrikaans for an English assignment, save both. Mark where a technical term came from and how you chose its equivalent. Consult your current course instructions about translation, proofreading and declarations. A practice accepted in one module may be restricted in another.</p>
 <h3>For journalists, publishers and translators</h3>
 <p>Save interview notes, an approved quotation and the final edited paragraph separately. A subeditor may change the headline and shorten the introduction without changing the reporting. When a translation is flagged, compare the source passage with the choices available to the translator. Ask why an honorific was kept, why two sentences were joined or why a local organisation retained its official English name.</p>
 <h3>Checking Afrikaans PDF documents</h3>
 <p>Start with a line containing an accented letter and another that wraps at a hyphen. Compare the uploaded text against the visible PDF. A page number inside a sentence, a missing column or a broken compound indicates an extraction problem. If the document is an image and the text cannot be recovered reliably, obtain a text copy from the author. Never guess at lost characters in a student’s submission.</p>
 <section id="accuracy"><h2>Accuracy, bias and the limits of a score</h2>
 <p>Studies of English learners have documented unequal outcomes with some detectors. Those findings cannot supply an Afrikaans error rate. A meaningful comparison here would need independently sourced examples across genres, varieties and levels of editing, with false positives and missed examples reported separately. We have no Afrikaans-specific benchmark to quote.</p>
 <p>If the two modes disagree, begin with the text both modes highlight and read it alongside its source. If neither highlights a passage, still check the facts. A high score cannot establish misconduct and a low score cannot authenticate a document. For a disputed essay, follow the steps to <a href="/guides/how-to-prove-you-wrote-an-essay-without-ai">document your writing process</a> and read <a href="/guides/why-was-my-essay-flagged-as-ai">why an essay might be flagged</a>.</p>
 <h3>AI writing and plagiarism answer different questions</h3>
 <p>A student can copy a paragraph from a printed book without using generative software. A generated paragraph can also contain a reference to a book that never existed. Use the <a href="/plagiarism-checker">plagiarism checker</a> to investigate overlap and the <a href="/citation-verifier">citation verifier</a> as a starting point for checking a reference. Open the cited edition and confirm that it supports the actual claim.</p></section>
 <div className="af-pair"><div><b>Writing patterns</b><p>Highlight → first draft → reason for a revision</p>Use <a href="/research">AI detection research</a> to examine how evidence was gathered.</div>
 <div><b>Source overlap</b><p>Matching text → original page → attribution</p>Check whether the wording is quoted and credited.</div></div>
 <p>Keep edits separate from the original if you use a <a href="/grammar-checker">grammar checker</a> or an <a href="/ai-summarizer">AI summarizer</a>. Check language availability and permission first.</p>
 <Native/>
 <section id="faq"><h2>Afrikaans AI checker FAQs</h2>{faq.map(([q,a],i)=><details key={q} lang={i>=35?'af':'en'}><summary>{q}</summary><p>{a}</p>{i===32&&<a href="/privacy">Privacy policy</a>}{i===13&&<a href="#negation">Explore negative sentences</a>}{i===28&&<a href="#how">Review a draft</a>}</details>)}</section>
 <section id="research"><h2>Sources and editorial review</h2>
 <p>AIDetector.cx · 21 December 2026. These materials inform the guide. The Afrikaans and Dutch examples await fluent editorial review. For an individual assignment, consult your current course rules.</p>
 <ul>{sources.map(([org,title,url,date,note])=><li key={url}><a href={url}>{title}</a> · {org} · {date}<br/>{note}</li>)}</ul></section>
 <h2>Related African language guides</h2>
 <p>Visit the <a href="/african-language-ai-detector">African language AI detector directory</a>. Compare singular and plural sentences in the <a href="/xhosa-ai-detector">Xhosa AI detector</a>. Compare the way words are built in <a href="/zulu-ai-detector">Zulu</a> and <a href="/swahili-ai-detector">Swahili</a>, or explore writing systems and usage in <a href="/amharic-ai-detector">Amharic</a>, <a href="/igbo-ai-detector">Igbo</a>, <a href="/yoruba-ai-detector">Yoruba</a>, <a href="/hausa-ai-detector">Hausa</a> and <a href="/pidgin-ai-detector">Nigerian Pidgin</a>.</p>
 <div className="al-box"><h3>Ready to review your draft?</h3><a href="#check" className="al-action">Check Afrikaans text for AI ↑</a></div>
 </article>
}
