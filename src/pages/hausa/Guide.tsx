import {Writing,Scripts,Letters,Regions} from './Workshop';
import Native from './Native';
import {faq} from './faq';

const references=[
 ["Paul Newman (2022)","https://www.cambridge.org/core/books/abs/history-of-the-hausa-language/hausa-language/429242C221AFBA1D927AF6DA2B677CD9","The Hausa Language","Places Hausa in the Chadic family and describes its geographic core."],
 ["Paul Newman (2022)","https://www.cambridge.org/core/books/abs/history-of-the-hausa-language/loanwords/0640E156A7CEB8784EF4D4D9AC021731","Loanwords","Traces how contact adds vocabulary to Hausa."],
 ["Schlippe et al. (2012)","https://research-karlsruhe.de/pubs/SLTU2012-Schlippe_Hausa_slides.pdf#page=6","Hausa Large Vocabulary Speech Recognition","Shows Boko and Ajami on slide six and studies speech technology."],
 ["Muhammad et al. (2025)","https://aclanthology.org/2025.africanlp-1.27/","HausaNLP: Current Status, Challenges and Future Directions for Hausa Natural Language Processing","Reviews datasets, dialect variation and tokenization."],
 ["Sani et al. (2025)","https://aclanthology.org/2025.semeval-1.261/","HausaNLP at SemEval-2025 Task 11: Advancing Hausa Text-based Emotion Detection","Studies multiple emotion labels in Hausa text."],
 ["Adelani et al. (2022)","https://aclanthology.org/2022.emnlp-main.298/","MasakhaNER 2.0: Africa-centric Transfer Learning for Named Entity Recognition","Tests recognition of names in African languages."],
 ["Alabi et al. (2025)","https://aclanthology.org/2025.emnlp-main.1413/","AFRIDOC-MT: Document-level MT Corpus for African Languages","Preserves document context in translation research."],
 ["Olufemi et al. (2025)","https://aclanthology.org/2025.africanlp-1.22/","Challenging Multimodal LLMs with African Standardized Exams: A Document VQA Evaluation","Examines model answers to African exam images."],
 ["Macko et al. (2023)","https://aclanthology.org/2023.emnlp-main.616/","MULTITuDE: Large-Scale Multilingual Machine-Generated Text Detection Benchmark","Compares generated-text detection across language settings."],
 ["UNESCO (2023)","https://www.unesco.org/en/articles/guidance-generative-ai-education-and-research","Guidance for generative AI in education and research","Addresses learner privacy and institutional responsibility."],
 ["Ibrahim Nasir (2013)","https://hausaproverbs.wordpress.com/2013/01/","Karin Magana, January archive","Records the two Hausa sayings discussed here."]
];

function Steps({items}:{items:string[][]}){
 return <ol className="al-flow">{items.map(([title,text],i)=><li key={title}>
 <svg width="38" height="38" aria-hidden="true"><path d="M19 0L38 19L19 38L0 19Z" fill="#166452"/><text x="19" y="25" fill="white" textAnchor="middle">{i+1}</text></svg><b>{title}</b>{text}</li>)}</ol>
}

export default function Guide(){
 return <article className="al-guide al-block">
 <div className="al-label">A guide for Hausa readers · December 2026</div>
 <h2>What is a Hausa AI detector?</h2>
 <p>A Hausa AI detector checks written Hausa for language patterns that can occur in AI-generated text. It helps students, editors and teachers select sentences for closer reading. To interpret those patterns, consider the writer’s spelling system, the intended audience and how the passage moved from first draft to final copy.</p>
 <h3>Key takeaways</h3>
 <div className="al-key">
 <p><b>Start with Boko</b>This guide covers checking Latin-script Hausa. Ajami is included for educational comparison.</p>
 <p><b>Keep the original</b>Save the source before editing hooks, changing quotations or converting a scanned page.</p>
 <p><b>Follow the evidence</b>Ask how a line was composed. A score cannot establish who wrote it.</p></div>
 <section id="how"><h2>How to check Hausa text for AI</h2>
 <Steps items={[
 ['Choose one voice','Select complete paragraphs by the same author. Separate a reporter’s account from an interview transcript.'],
 ['Inspect the input','Paste or upload the text. Compare a word containing ƙ with the original. Select Detect AI when ready.'],
 ['Read the result','Compare Balanced and High-Sensitivity highlights. Ask what the writer needed to communicate in each passage.']
 ]}/>
 <p><a href="#check" className="al-action">Check Hausa Text for AI</a></p>
 <a href="#examples">Explore Hausa Writing Examples</a> · <a href="#harshen-hausa" lang="ha">Karanta wannan bayani cikin Hausa</a></section>
 <Writing/>
 <section id="language"><h2>Understanding the Hausa language</h2>
 <p>Hausa belongs to the Chadic branch of Afro-Asiatic. Paul Newman places the historic core of Hausaland around Zaria, Kano and Katsina. Today readers encounter <span lang="ha">Harshen Hausa</span> in novels, classroom exercises, market messages, radio news and online discussions across West and Central Africa.</p>
 <p>A single market report can pass through several hands. A trader names a price over the phone. A reporter writes it down, an editor specifies the unit and a presenter repeats the figure after a commercial break. A reader who sees only the final script may miss why the same number appears three times.</p></section>
 <Scripts/><Letters/>
 <h2 id="method">How AI detection works for Hausa writing</h2>
 <p>One research question is how surprising a sequence looks to a language model. Perplexity describes uncertainty about what comes next. A familiar radio introduction might be easy to predict because the station prescribes it. An unfamiliar village name might be surprising even when a reporter copied it exactly.</p>
 <p>Another question concerns variation across a text. Researchers sometimes call uneven clustering or variation burstiness. A sequence of brief questions followed by a long answer has a rhythm set by the interview. The same speaker reading a timetable will sound quite different. These concepts help explain detection research without specifying the formula behind this tool.</p>
 <p>The existing <a href="/detector">AI text detector</a> includes a Hausa language profile. Read <a href="/guides/how-ai-detection-works">how AI detection works</a> for a wider discussion of text patterns and interpretation.</p>
 <h2>Why Hausa AI detection is challenging</h2>
 <table><thead><tr><th scope="col">Detail in the text</th><th scope="col">Question worth asking</th></tr></thead><tbody>
 <tr><td>Hooks disappear after the first page</td><td>Did the second contributor type on another keyboard or extract a scan?</td></tr>
 <tr><td>Each paragraph ends with the same appeal</td><td>Did the producer expect people to hear only part of the broadcast?</td></tr>
 <tr><td>A new spelling appears inside quotation marks</td><td>Is the editor preserving a speaker’s regional pronunciation?</td></tr>
 <tr><td>Names appear in a different order</td><td>Did the source combine right-to-left handwriting with a left-to-right index?</td></tr>
 </tbody></table>
 <Regions/>
 <h2 id="spelling">What ordinary spelling leaves to the reader</h2>
 <p>Hausa uses five written vowel letters, a, e, i, o and u. Vowel duration and pitch can distinguish meanings. Ordinary Boko usually leaves both unspecified. A pronunciation guide may place a line above a long vowel and a grave accent over a low tone. A newspaper can print the same words without those marks.</p>
 <p>In <span lang="ha">shayi</span> (tea), sh works together. In <span lang="ha">tsuntsu</span> (bird), ts occurs twice. Breaking such pairs across a line can make a reading exercise harder. When checking a PDF, look for spaces introduced in the middle of a word. Keep the original file beside any corrected transcription.</p>
 <h2 id="languages">Hausa and English code-switching</h2>
 <figure className="al-box"><div className="al-switch"><span lang="ha">Na aika da</span><span>assignment</span><span lang="ha">ɗina jiya.</span></div>
 <figcaption>“I sent my assignment yesterday.” A student keeps the English course label inside a Hausa statement.</figcaption></figure>
 <p>A university class may use one English term for an assessed task. A merchant writing <span lang="ha">“An karɓi payment”</span> (payment received) may be echoing the label in a banking message. When that WhatsApp exchange becomes a social media post, the editor may add a translation for customers. Keep the original quotation separate from that addition.</p>
 <h3>Arabic vocabulary and the language of a sentence</h3>
 <p>Borrowing happens when a community makes a word part of its everyday vocabulary. The Hausa noun <span lang="ha">littafi</span> (book) has an Arabic history. The plural <span lang="ha">littattafai</span> shows how Hausa speakers use it within Hausa grammar. Contrast a borrowed word with a teacher quoting a complete Arabic line and explaining it in Hausa. Mark the quotation and its source before reviewing the explanation.</p>
 <h2>Human-written and AI-generated Hausa text</h2>
 <p>Compare a documented traditional saying below with this AI-drafted line, <span lang="ha">“An buɗe kasuwa da sassafe.”</span> It means “The market opened early in the morning.” The new line is easy to read but gives no town, date or witness. An editor would seek those details before treating it as news. A human writer could produce the same brief sentence for a picture caption.</p>
 <p>The older saying has a publication trail. That tells us it circulated before this example was drafted. It cannot tell us who pasted it into a current essay. A fair comparison starts by separating inherited words from the writer’s own argument.</p>
 <h2 id="proverbs">Hausa proverbs and artificial intelligence</h2>
 <p>These examples of <span lang="ha">karin magana</span> appear in <a href="https://hausaproverbs.wordpress.com/2013/01/">Ibrahim Nasir’s collection</a>. The English readings and situations are illustrative.</p>
 <blockquote><svg viewBox="0 0 120 46" width="110" aria-hidden="true"><ellipse cx="28" cy="28" rx="24" ry="13" fill="#99d6cf" stroke="#176555" strokeWidth="3"/><path d="M52 28H114" strokeWidth="7" strokeLinecap="round" stroke="#176555"/><path d="M28 1Q12 20 28 20Q44 20 28 1" fill="#333c96"/></svg>
 <span lang="ha">Ruwa cikin cokali, ya ishi mai hankali wanka.</span></blockquote>
 <p>Literally, water in a spoon is enough for a wise person to bathe. Imagine an adviser hinting that a visitor is ready to leave. A perceptive host needs only a small clue. A translation focused on water conservation would lose the point.</p>
 <blockquote lang="ha">Duniya rawar ‘yan mata, na gaba ya koma baya.</blockquote>
 <p>The world is like a dance of girls in which the one in front moves to the back. The image can remind a successful person that positions change. Asked to explain it, an AI system might describe a dance routine. Ask what just changed in the conversation and who stood to gain from the reminder.</p>
 <h2>Oral literature, tatsuniya and poetry</h2>
 <p>In a <span lang="ha">tatsuniya</span>, a folktale, listeners may join in a song each time a character arrives. A page of repeated lines can represent a room full of voices. Mark the storyteller’s turns and the audience response before interpreting repetition. For a poem, preserve line endings and note which words fall on a recurring beat.</p>
 <p>When collecting a story, ask the narrator where they learned it and which details they changed for this audience. Record permission for publication separately. An accurate transcription may include hesitation and repetition that a later school edition removes.</p>
 <h2>Can ChatGPT, Gemini and Claude write Hausa?</h2>
 <p>These tools can attempt Hausa drafts. For a practical review, have someone read a generated market announcement and explain where to go, what to bring and when to arrive. Compare the answers with the organiser’s instructions. A missing time or a changed place matters more to the listener than polished wording.</p>
 <p>Olufemi and colleagues examined models answering questions from African exam images. Reading a question, generating an answer and identifying an unknown writer are three different tasks. A result for one cannot validate another.</p>
 <h2 id="school">Hausa AI detector for students and teachers</h2>
 <p>Consider a WAEC or NECO practice task asking for a letter to the head teacher. Several pupils may begin with the same greeting. Focus the conversation on a choice the pupil made, such as which incident best supports a request for a classroom repair.</p>
 <Steps items={[
 ['Read the instructions','Underline compulsory phrases and clarify the rules for dictionaries, collaboration and AI assistance.'],
 ['Ask about a revision','Let the student explain a change in their chosen language. Look together at the earlier version.'],
 ['Document the decision','Record the evidence, unresolved points and the route for challenging a decision.']
 ]}/>
 <p>Keep a dated outline using <a href="/guides/how-to-prove-you-wrote-an-essay-without-ai">how to prove you wrote an essay</a>. Review <a href="/guides/why-was-my-essay-flagged-as-ai">AI detection false positives</a> before opening a formal inquiry.</p>
 <h2>Journalists and publishers</h2>
 <p>Compare a radio script with the reporter’s recording, the editor’s corrections and the final broadcast. Note where a quote ends and interpretation begins. Use <a href="/citation-verifier">citation verification</a> to investigate references, then open the cited source to check the words in context.</p>
 <p>Keep English copy edited with a <a href="/grammar-checker">grammar checker</a> separate from the Hausa original. Label any output from an <a href="/ai-summarizer">AI summarizer</a> in the newsroom folder so nobody mistakes a summary for a witness statement.</p>
 <h2>Can translated Hausa text be flagged?</h2>
 <p>Yes. A translator may repeat an approved term throughout a public information leaflet. Compare headings, dates, units and names across versions. A machine draft and a translator’s revision can share most of their words yet differ on the one instruction a reader needs. Only a side-by-side review can reveal that change.</p>
 <section id="accuracy"><h2>How accurate is AI detection for Hausa?</h2>
 <p>We have no independent Hausa-specific percentage to report. A useful evaluation would compare documented human and generated passages on the same subjects. It would separate edited articles from first drafts and record variety, length, spelling and translation history. Ajami manuscripts would need their own evidence and knowledgeable readers.</p>
 <p>Count false positives when original work is flagged and false negatives when generated writing goes unnoticed. A system that performs well on news could still struggle with brief messages. A collection of Hausa news articles alone cannot answer the classroom question.</p>
 <h3>Understanding your result</h3>
 <p>Find a highlighted sentence and read the preceding paragraph. If only High-Sensitivity highlights it, look for a standard instruction or repeated quotation. If both modes highlight it, remember they read the same document. A low score also leaves open whether sources were acknowledged.</p></section>
 <h2>AI detection and plagiarism detection</h2>
 <table><thead><tr><th scope="col">Tool</th><th scope="col">Follow-up question</th></tr></thead><tbody>
 <tr><td><a href="/">AI detector</a></td><td>What drafting or editing choice might explain this pattern?</td></tr>
 <tr><td><a href="/plagiarism-checker">Plagiarism checker</a></td><td>Does the matched text need quotation marks or a source credit?</td></tr></tbody></table>
 <p>A correctly attributed proverb may match a published collection. An uncredited translation can copy an idea while sharing few words. Follow the idea back to the earliest source you can find.</p>
 <Native/>
 <section id="faq"><h2>Hausa AI detector FAQs</h2>{faq.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>
 <section id="research"><h2>Research and sources</h2>
 <p>These publications inform the language and classroom guide. None supplies an accuracy figure for this checker.</p>
 <ul className="al-refs">{references.map(([by,link,title,note])=><li key={link}>{by}. <a href={link}>{title}</a>. {note}</li>)}</ul>
 <a href="/research">AI detection research</a></section>
 <h2>Related African languages</h2>
 <p><a href="/african-language-ai-detector">Explore African Language AI Detectors</a>. Compare the dotted letters in the <a href="/igbo-ai-detector">Igbo AI detector</a> guide and pitch distinctions in the <a href="/yoruba-ai-detector">Yoruba AI detector</a> guide. See the <a href="/pidgin-ai-detector">Nigerian Pidgin AI detector</a> for conversational writing. · <a href="/swahili-ai-detector">Swahili AI Detector</a> · <a href="/amharic-ai-detector">Amharic AI Detector</a> · <a href="/zulu-ai-detector">Zulu AI Detector</a> · <a href="/afrikaans-ai-detector">Afrikaans AI detector</a></p>
 <div className="al-box"><h3>Ready to Check Your Hausa Writing?</h3><a className="al-action" href="#check">Try the Free Hausa AI Detector</a><small>Current account limits apply. Review the <a href="/terms">terms of use</a>.</small></div>
 </article>
}
