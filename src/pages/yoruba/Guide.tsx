import {Writing,ToneLab,Alphabet,Regions} from './LanguageLab';
import NativeGuide from './NativeGuide';
import {faq} from './faq';

const sources=[
 [
  "Adelani et al. (2021)",
  "https://aclanthology.org/2021.mtsummit-research.6/",
  "The Effect of Domain and Diacritics in Yoruba–English Neural Machine Translation",
  "Tests how subject matter and written marks affect translation."
 ],
 [
  "Akpobi (2025)",
  "https://aclanthology.org/2025.africanlp-1.1/",
  "Yankari: Monolingual Yoruba Dataset",
  "Documents a collection of Yoruba text for language research."
 ],
 [
  "Alabi et al. (2025)",
  "https://aclanthology.org/2025.emnlp-main.1413/",
  "AFRIDOC-MT: Document-level MT Corpus for African Languages",
  "Extends translation evaluation beyond single sentences."
 ],
 [
  "Alqahtani et al. (2019)",
  "https://aclanthology.org/D19-1151/",
  "Efficient Convolutional Neural Networks for Diacritic Restoration",
  "Studies how models predict missing marks."
 ],
 [
  "Olufemi et al. (2025)",
  "https://aclanthology.org/2025.africanlp-1.22/",
  "Challenging Multimodal LLMs with African Standardized Exams: A Document VQA Evaluation",
  "Evaluates questions presented as exam images."
 ],
 [
  "Ndubuisi-Obi et al. (2019)",
  "https://aclanthology.org/P19-1625/",
  "Wetin dey with these comments? Modeling Sociolinguistic Factors Affecting Code-switching Behavior in Nigerian Online Discussions",
  "Connects language choice with social context."
 ],
 [
  "Macko et al. (2023)",
  "https://aclanthology.org/2023.emnlp-main.616/",
  "MULTITuDE: Large-Scale Multilingual Machine-Generated Text Detection Benchmark",
  "Compares detection across languages and generators."
 ],
 [
  "Liang et al. (2023)",
  "https://doi.org/10.1016/j.patter.2023.100779",
  "GPT detectors are biased against non-native English writers",
  "Documents false positives in English learner writing."
 ],
 [
  "UNESCO (2023)",
  "https://www.unesco.org/en/articles/guidance-generative-ai-education-and-research",
  "Guidance for generative AI in education and research",
  "Guides educational decisions and data protection."
 ],
 [
  "Karin Barber (online 2020)",
  "https://www.cambridge.org/core/books/abs/i-could-speak-until-tomorrow/anthropology-text-and-town/F5B4B5C3690055B9AA94C49866685FBD",
  "Anthropology, Text and Town (Chapter 1)",
  "Situates praise poetry in Okuku."
 ]
];
function Steps({items}:{items:string[][]}){
 return <ol className="al-flow">{items.map(([title,body],i)=><li key={title}>
 <svg width="36" height="36" aria-hidden="true"><circle cx="18" cy="18" r="17" fill="#116456"/><text x="18" y="24" textAnchor="middle" fill="white">{i+1}</text></svg>
 <b>{title}</b>{body}</li>)}</ol>
}
export default function Guide(){
 return <article className="al-guide al-block">
 <div className="al-label">A reader’s guide · 19 December 2026</div>
 <h2>What is a Yoruba AI detector?</h2>
 <p>A Yoruba AI detector reviews written Yoruba for patterns that may occur in machine-generated text. It helps a reader decide which sentences to examine more closely. To understand a highlighted passage, bring the original spelling, the writer’s sources and the circumstances of composition into the discussion.</p>
 <h3>Key takeaways</h3>
 <div className="al-key"><p><b>Keep the dots</b>Removing an underdot can change a letter. Removing an accent can change a word.</p>
 <p><b>Identify the voice</b>A student may be quoting a grandparent, translating a notice or explaining a proverb.</p>
 <p><b>Ask for a draft</b>A sentence highlight is a starting point for a question. It cannot establish authorship.</p></div>
 <section id="how"><h2>How to check Yoruba text for AI</h2>
 <Steps items={[
 ['Choose a passage','Use a complete argument or scene. Remove private details and confirm permission to share the text.'],
 ['Check the spelling','Paste or upload your passage. Compare a marked word with the original, then choose Detect AI.'],
 ['Read around each highlight','Compare both modes. Read the previous and following sentences before deciding what to ask.']
 ]}/>
 <p><a className="al-action" href="#check">Check Yoruba Text for AI</a></p>
 <a href="#examples">Explore Yoruba Writing Examples</a> · <a href="#tones">Explore Yoruba Tone Marks</a></section>
 <Writing/>
 <section id="language"><h2>Understanding the Yoruba language</h2>
 <p><span lang="yo">Èdè Yorùbá</span> belongs to the Niger-Congo language family. It is spoken across southwestern Nigeria and in communities in Benin and Togo. Its written form travels through schoolbooks, newspapers, religious publications and family messages. Each setting makes different demands on a reader.</p>
 <p>Imagine a radio producer turning a caller’s directions into a traffic bulletin. The caller can point out a junction by a nickname. The producer might add the formal road name and repeat it for people who have just tuned in. The extra precision and repetition come from editing for listeners. Save both versions if the wording matters.</p></section>
 <ToneLab/><Alphabet/>
 <h2 id="method">How AI detection works for Yoruba writing</h2>
 <p>Language researchers can compare how readily a model predicts the next piece of text. Perplexity describes that uncertainty. A familiar school greeting may be predictable even when a pupil composes the rest of the letter alone. A family name unfamiliar to the model can have the opposite effect.</p>
 <p>Burstiness describes variation across a passage, such as a run of short replies followed by one long explanation. Compare a market conversation with a list of prices. The demands of each form help explain its rhythm. These are concepts in detection research. They do not specify the formula behind your result.</p>
 <p>The existing <a href="/detector">AI text detector</a> supports Yoruba and provides sentence highlights. Read <a href="/guides/how-ai-detection-works">how AI detection works</a> for the broader method.</p>
 <h2>Why Yoruba AI detection is challenging</h2>
 <table><thead><tr><th scope="col">What you see</th><th scope="col">What to check</th></tr></thead><tbody>
 <tr><td>Every name loses its dots after export</td><td>Compare a screenshot of the original with the extracted text. The conversion may have dropped marks.</td></tr>
 <tr><td>A new spelling halfway through an interview</td><td>Look for a change of speaker or a transcription by a second editor.</td></tr>
 <tr><td>Repeated formal sentences in a report</td><td>Find the reporting template. Which words was every contributor required to use?</td></tr>
 <tr><td>An unfamiliar word in a story</td><td>Ask a local reader about the term before accepting a software suggestion to replace it.</td></tr>
 </tbody></table>
 <Regions/>
 <h2 id="orthography">Yoruba tone marks and AI detection</h2>
 <p>Two documents can display the same <span lang="yo">ẹ́</span> yet store it differently. One can use a dotted letter followed by a combining acute accent. Another can store e, a dot below and a high tone as separate characters. Search tools may handle those sequences differently. A broken search match tells you about the text representation, not the author.</p>
 <p>Keep the source file before proofreading. If an editor supplied marks to a previously unmarked interview, ask which choices the speaker confirmed. Predicting a missing accent is a language-processing task with several possible answers. It cannot recover a writer’s intention with certainty.</p>
 <h2 id="switching">Yoruba and English code-switching</h2>
 <figure className="al-box"><div className="al-switch"><span lang="yo">Mo ti fi</span><span>the final draft</span><span lang="yo">ránṣẹ́.</span></div>
 <figcaption>“I’ve sent the final draft.” The English noun phrase names the document inside a Yoruba sentence.</figcaption></figure>
 <p>A Lagos newsroom might call one file “the final draft” because that is its name in a shared folder. The reporter keeps the label when speaking to an editor. Translating it could make the file harder to find. Ask whether the English words identify a file, quote an official or mark a change of audience.</p>
 <h2>Human-written and AI-generated Yoruba text</h2>
 <p>Compare a documented traditional line below with these AI-drafted examples. The traditional wording predates this exercise. Its survival across many performances makes it a useful example of language that people share. Neither set provides a controlled test of the checker.</p>
 <div className="al-key">
 <p><b>Business notice</b><span lang="yo">A ó ṣí ṣọ́ọ̀bù ní ọ̀la.</span> “We’ll open the shop tomorrow.” Find the posting date before interpreting tomorrow.</p>
 <p><b>News lead</b><span lang="yo">Òjò rọ̀ ní Ìbàdàn lánàá.</span> “It rained in Ibadan yesterday.” Check the reporting date and local evidence. Fluent wording can hide an unsupported claim.</p>
 <p><b>Translation</b>“The meeting has ended.” <span lang="yo">Ìpàdé ti parí.</span> The brief message leaves little scope for variation. Two translators might independently choose it.</p>
 </div>
 <h2 id="proverbs"><span lang="yo">Òwe Yorùbá</span> · Proverbs, idioms and AI</h2>
 <p>Both sayings come from the University of Nebraska–Lincoln collection <a href="https://yoruba.unl.edu/yoruba.php-text%3D1d%26view%3D0%26uni%3D0%26l%3D16.htm">Yoruba Proverbs</a>. The situations and English readings here illustrate possible uses.</p>
 <blockquote><svg viewBox="0 0 64 64" width="58" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="white" stroke="#086656" strokeWidth="3"/><path d="M32 12V32L48 40" stroke="#353c99" strokeWidth="5" fill="none" strokeLinecap="round"/></svg>
 <span lang="yo">Orí iṣẹ́ laago ńkú lé.</span><br/>A clock dies on the job.</blockquote>
 <p>A clock keeps working until it stops. An elder might praise a craftsperson’s lifelong dedication this way. A literal translation about a broken clock misses the compliment. Ask who is being remembered and why the speaker chose that image.</p>
 <blockquote><span lang="yo">Oníṣòwó wà lóòrùn, náwónáwó wà níbòji.</span><br/>The trader is in the sun, the spender in the shade.</blockquote>
 <p>Picture someone standing in the heat to earn money while another spends it in comfort. A family member could use the contrast to challenge careless spending. An AI explanation that turns the saying into advice about weather loses the criticism.</p>
 <h2>Oríkì and oral literature</h2>
 <p>In praise poetry, a performer can call someone by a succession of names, recalling ancestors, occupations and memorable events. A listener may recognise a family history in a single epithet. A transcript can preserve the repeated opening of each line while losing the pause that invited a response.</p>
 <p>Keep line breaks, identify the performer with permission and record what prompted the performance. Ask which lines circulate in the family and which were improvised. A repeated refrain in a folktale can also cue the audience to join in. Judging either form by the conventions of an essay obscures how it works.</p>
 <h2>Can ChatGPT, Gemini and Claude write Yoruba?</h2>
 <p>All three can attempt Yoruba writing. To review a draft, ask a fluent reader to retell its meaning without seeing the prompt. Compare that account with what you requested. Look for a polite form that became too familiar, a place name treated as an ordinary word or a proverb attributed to an invented source.</p>
 <p>Olufemi and colleagues studied models answering questions from African exam images, including Yoruba material. Reading an exam image and composing a Yoruba essay are different tasks. Neither tells us which system, if any, produced an unknown paragraph.</p>
 <h2 id="school">Yoruba AI detector for students and teachers</h2>
 <p>Consider a WAEC or NECO practice exercise asking pupils to write a formal letter. The class learned the same way to address the recipient. A more informative question concerns the middle paragraph. Why did the writer choose that particular example to support a request?</p>
 <Steps items={[
 ['Read the assignment','Identify prescribed headings and any rules about dictionaries, translation and AI assistance.'],
 ['Invite an explanation','Ask the learner to show a draft and explain one change in Yoruba or another agreed language.'],
 ['Review the evidence','Weigh the explanation against the rubric. Record uncertainties and explain how the student can respond.']
 ]}/>
 <p>Students can keep a revision history using the guide on <a href="/guides/how-to-prove-you-wrote-an-essay-without-ai">how to prove you wrote an essay</a>. Teachers can review <a href="/guides/why-was-my-essay-flagged-as-ai">AI detection false positives</a> before discussing a result.</p>
 <h2>Writers, journalists and publishers</h2>
 <p>Keep an interview transcript separate from the edited article. Label passages where an editor shortened a response or expanded a local expression. Ask the speaker to approve sensitive quotations. Use <a href="/citation-verifier">citation verification</a> to investigate references and open each source to check what it actually says.</p>
 <p>For English companion material, a <a href="/grammar-checker">grammar checker</a> may help with a caption. Keep output from an <a href="/ai-summarizer">AI summarizer</a> in a separate file so a generated summary never becomes an attributed quotation.</p>
 <h2>Can translated Yoruba text be flagged?</h2>
 <p>Yes. A health leaflet might repeat an instruction because the translator needs every page to work on its own. Compare each occurrence with the source and the approved glossary. A human translator, a machine translation system and a proofreader can all contribute to one sentence. A score cannot separate those contributions.</p>
 <section id="accuracy"><h2>How accurate is AI detection for Yoruba?</h2>
 <p>There is no verified Yoruba-specific percentage to report here. A useful evaluation would need independently documented human and generated work from comparable settings. A collection of Yoruba news articles alone would tell us little about handwritten school essays transcribed without accents.</p>
 <p>Compare results by length, regional variety, tone marking, translation and editing history. Count both false positives, where original writing is flagged, and false negatives, where generated text goes unnoticed. Research on English learners raises a fairness question that needs separate investigation in Yoruba.</p>
 <h3>Understanding your results</h3>
 <p>Start with one highlighted sentence. If only High-Sensitivity draws attention to it, identify which words the assignment supplied. If both modes highlight it, remember that both read the same passage. Agreement gives you a place to look. A low result also leaves questions open, including whether the writer acknowledged borrowed ideas.</p></section>
 <h2>AI detection and plagiarism detection</h2>
 <table><thead><tr><th scope="col">Tool</th><th scope="col">Question for the reader</th></tr></thead><tbody>
 <tr><td><a href="/">AI detector</a></td><td>What could explain a highlighted pattern in the writer’s own sentences?</td></tr>
 <tr><td><a href="/plagiarism-checker">Plagiarism checker</a></td><td>Where else does this wording appear, and did the author credit the source?</td></tr></tbody></table>
 <p>A properly attributed proverb can match a collection. An uncited translation can borrow an idea without matching the source word for word. Check attribution in both languages.</p>
 <NativeGuide/>
 <section id="faq"><h2>Yoruba AI detector FAQs</h2>{faq.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>
 <section id="research"><h2>Research and further reading</h2>
 <p>These sources document language use, computing and educational practice. None evaluates this checker on Yoruba text.</p>
 <ul className="al-refs">{sources.map(([by,url,title,note])=><li key={url}>{by}. <a href={url}>{title}</a>. {note}</li>)}</ul>
 <a href="/research">AI detection research</a></section>
 <h2>Related African languages</h2>
 <p><a href="/african-language-ai-detector">Explore African Language AI Detectors</a> or compare how dotted vowels work in the <a href="/igbo-ai-detector">Igbo AI detector</a> guide. For hooked letters and writing direction, see the <a href="/hausa-ai-detector">Hausa AI detector</a>. Explore mixed-language messages in the <a href="/pidgin-ai-detector">Nigerian Pidgin AI detector</a> guide. · <a href="/swahili-ai-detector">Swahili AI Detector</a> · <a href="/amharic-ai-detector">Amharic AI Detector</a> · <a href="/zulu-ai-detector">Zulu AI Detector</a> · <a href="/afrikaans-ai-detector">Afrikaans AI detector</a></p>
 <div className="al-box"><h3>Ready to Check Your Yoruba Writing?</h3>
 <a className="al-action" href="#check">Try the Free Yoruba AI Detector</a>
 <small>Access depends on your current allowance. See the <a href="/terms">terms of use</a>.</small></div>
 </article>
}
