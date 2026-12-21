import {Characters,Examples,MapGuide} from './Workshop';
import IgboGuide from './IgboGuide';
import {faq} from './faq';

function Steps({items}:{items:string[]}){
 return <ol className="ig-flow">{items.map((item,i)=><li key={item}>
 <svg viewBox="0 0 76 28" width="76" height="28" aria-hidden="true"><circle r="13" cx="14" cy="14" fill="#343b99"/><text x="14" y="19" textAnchor="middle" fontSize="14" fill="white">{i+1}</text>{i<items.length-1&&<path d="M34 14H69M61 7L69 14L61 21" stroke="#158174" strokeWidth="2" fill="none"/>}</svg>{item}</li>)}</ol>
}
const sources=[
 ['Ezeani et al. (2018)','Igbo Diacritic Restoration using Embedding Models','https://aclanthology.org/N18-4008/','Explores how surrounding words inform the recovery of missing marks.'],
 ['Emezue et al. (2024)','The IgboAPI Dataset: Empowering Igbo Language Technologies through Multi-dialectal Enrichment','https://aclanthology.org/2024.lrec-main.1384/','Connects dialect variants, definitions and examples for language technology.'],
 ['Ndubuisi-Obi et al. (2019)','Wetin dey with these comments? Modeling Sociolinguistic Factors Affecting Code-switching Behavior in Nigerian Online Discussions','https://aclanthology.org/P19-1625/','Examines the social context of switching in Nigerian discussions.'],
 ['Adelani et al. (2022)','MasakhaNER 2.0: Africa-centric Transfer Learning for Named Entity Recognition','https://aclanthology.org/2022.emnlp-main.298/','Studies recognition of names across African languages.'],
 ['Alabi et al. (2022)','Adapting Pre-trained Language Models to African Languages via Multilingual Adaptive Fine-Tuning','https://aclanthology.org/2022.coling-1.382/','Investigates language adaptation across tasks.'],
 ['Olufemi et al. (2025)','Challenging Multimodal LLMs with African Standardized Exams: A Document VQA Evaluation','https://aclanthology.org/2025.africanlp-1.22/','Tests answering questions from exam images in Igbo, Hausa and Yoruba.'],
 ['Macko et al. (2023)','MULTITuDE: Large-Scale Multilingual Machine-Generated Text Detection Benchmark','https://aclanthology.org/2023.emnlp-main.616/','Demonstrates the importance of naming test languages and generators.'],
 ['Liang et al. (2023)','GPT detectors are biased against non-native English writers','https://doi.org/10.1016/j.patter.2023.100779','Studies false positives in English writing. Its findings do not quantify errors in Igbo.'],
 ['UNESCO (2023)','Guidance for generative AI in education and research','https://www.unesco.org/en/articles/guidance-generative-ai-education-and-research','Discusses privacy, linguistic diversity and human oversight.']
];

export default function Reading(){
 return <article className="al-guide al-block">
 <div className="al-label">AIDetector.cx · Writing guide</div>
 <small>Prepared <time dateTime="2026-12-19">19 December 2026</time> · Native-speaker review pending</small>
 <h2>What is an Igbo AI detector?</h2>
 <p>An Igbo AI detector is a tool that examines Igbo writing for patterns associated with text generation. It helps a reader choose passages to review alongside the writer’s notes, sources and earlier drafts. Dialect, editing and translation can all affect those patterns. A result cannot establish authorship on its own.</p>
 <h2 id="how">How to check Igbo text for AI</h2>
 <Steps items={['Save an original copy.','Paste only what you may share.','Compare dots and tones.','Select Detect AI.','Read both modes.','Inspect each highlight.','Ask what explains it.']}/>
 <p>Try a quick check of the copy before you start. Pick a name, a word with a dotted vowel and the last line of a paragraph. Compare all three with the file you received. If something has disappeared, find out whether the keyboard, PDF extraction or a change of font caused it. Keep a separate record of any corrections.</p>
 <p>The limits shown by the <a href="/detector">AI text detector</a> depend on your current access. The writing examples below never trigger an analysis. <a href="#check">Try the Free Igbo AI Detector</a>.</p>
 <h3>What can patterns tell us?</h3>
 <p>In natural language processing, researchers may examine repeated phrases, sentence structure and the distribution of vocabulary. Perplexity measures how surprising a sequence is to a particular model. Burstiness describes variation, such as alternating short and long sentences. Both depend on the sample. A class reciting a familiar response can be highly predictable.</p>
 <p>These are general concepts from <a href="/guides/how-ai-detection-works">AI detection research</a>. This page uses the existing checker with its Igbo language profile. It sends no special instructions about your town or dialect, and it does not translate your text into English first.</p>
 <h2 id="language">Reading Igbo in context</h2>
 <p>Igbo, or <span lang="ig">Asụsụ Igbo</span>, belongs to the Igboid group of the Niger-Congo family. It is spoken in Nigeria and in communities around the world. Standard Igbo gives writers a shared form for textbooks, news and public communication. A storyteller may choose local vocabulary to keep the sound of a particular voice.</p>
 <p>Notice the choices a teacher makes when turning a recorded story into a reading exercise. The teacher might separate speakers, expand a shortened expression and supply tone marks for beginners. The result is more regular than the recording. An editor who keeps only that final copy loses the best evidence of why it changed.</p>
 <p>For an introduction to the alphabet, see <a href="https://elias.unix.fas.harvard.edu/languages/igbo/beginning/1/igbos-and-their-language">Harvard’s Igbo course</a>. For a multilingual comparison, visit the <a href="/african-language-ai-detector">African language AI detector</a>.</p>
 <Characters/>
 <Examples/>
 <h2>Why Igbo AI detection is challenging</h2>
 <table><thead><tr><th>What you notice</th><th>What to check before drawing a conclusion</th></tr></thead><tbody>{[
 ['Unmarked tone','Read the surrounding clause. Is the speaker discussing bedding or tailoring?'],
 ['Missing dots','Compare a name in the PDF and the pasted text. An export may have lost marks.'],
 ['Regional words','Ask the speaker which term fits the occasion before changing it to a more familiar word.'],
 ['A familiar proverb','Find its function in the story. A conventional line may introduce an original argument.'],
 ['English inside Igbo','Identify course titles, quoted policies and software labels that need to stay in English.'],
 ['Regular translation','Look for an approved glossary that requires the same translation each time.'],
 ['Formal assignments','Compare the opening sentences with the teacher’s template.'],
 ['Digital shorthand','Check whether a single contributor wrote all the messages.'],
 ['A short excerpt','A heading cannot show how an argument develops. Request a complete section.'],
 ['Limited evaluation','Ask whether an evaluation included comparable Igbo material and editing conditions.']
 ].map(([a,b])=><tr key={a}><th scope="row">{a}</th><td>{b}</td></tr>)}</tbody></table>
 <MapGuide/>
 <h2>Igbo and English in one passage</h2>
 <p>A student may quote the title of an English assignment in an Igbo explanation. A trader may use the label printed on an invoice. In a WhatsApp group, someone may repeat the English text of a notice and explain it to relatives in Igbo. A familiar loanword and a deliberate switch into a longer quotation deserve different readings.</p>
 <figure className="al-box"><div className="al-switch"><span lang="ig">Pịa</span><span lang="en">Save</span><span lang="ig">tupu ị pụọ.</span></div>
 <figcaption>“Click Save before you leave.” The middle word reproduces a menu label. Translating that label could make the instruction harder to follow.</figcaption></figure>
 <p>For a news commentary, mark the sentence where the official quotation ends. In a personal story, check whether the narrator has begun imitating another speaker. For an academic discussion, find out whether the English term came from a prescribed reading. The same change of language can serve several purposes.</p>
 <h2>Human-written or generated? Compare the evidence</h2>
 <p>The examples above and the two below are illustrative AI-generated lines. No human comparison sample with verified authorship is presented. Use the same questions for any text, regardless of what you suspect about its origin.</p>
 <div className="ig-compare"><div><h3>News report</h3><p lang="ig">Mmiri ozuzo mebiri ụzọ ahụ n’abalị ụnyaahụ.</p><p>“Rain damaged the road last night.” A precise time sounds factual. Check the date of the dispatch and a witness account.</p></div>
 <div><h3>Translation</h3><p lang="ig">A ga-eme nzukọ ahụ echi.</p><p>“The meeting will take place tomorrow.” An impersonal construction is natural in a notice. Check the date on the original before using the translation.</p></div></div>
 <h2><span lang="ig">Ilu Igbo</span> and the meaning behind the words</h2>
 <p>Consider <span lang="ig">“Egbe bere, ugo bere.”</span> A kite and an eagle are each allowed to perch. In a disagreement about space in a market, the speaker may be asking both parties to recognise the other’s right to be there. A literal account of two birds misses that appeal.</p>
 <p><span lang="ig">“Onye ajụjụ anaghị efu ụzọ”</span> connects asking questions with finding one’s way. A grandmother might use it to encourage a child to speak up in class. The example in the writing explorer places the same advice in a family memory. Compare these <a href="https://igbos.wiki/index.php?lang=en&amp;page=discover&amp;sub=proverbs">recorded sayings</a> with the wording familiar to your community. In oral storytelling, the listener’s response can be part of the meaning.</p>
 <h2>Can ChatGPT, Gemini and Claude write Igbo?</h2>
 <p>All three can attempt Igbo text. A fluent opening can still lead into an invented expression, a mistaken kinship term or inconsistent tone marks. Ask a reader to explain the passage in their own words before relying on a translation. For a technical term, compare the proposed word with actual usage in a textbook or specialist glossary.</p>
 <p>Olufemi and colleagues studied models from all three families on questions drawn from exam images. Answering a multiple-choice question is a different task from writing a story in a particular variety of Igbo. Their results do not rate this detector or establish the authorship of an essay.</p>
 <h2>Students, teachers and academic review</h2>
 <blockquote>Use a result as supporting information. Give the student a chance to explain the writing process and provide drafts, research notes or revision history. A score alone cannot establish misconduct.</blockquote>
 <Steps items={['Read the assignment rules.','Compare drafts and sources.','Listen to the writer’s account.','Document the decision.']}/>
 <p>For WAEC or NECO practice, compare a pupil’s answer with the wording supplied in the exercise. In an Igbo literature class, distinguish a quotation from a novel from the pupil’s analysis. For an undergraduate interview project, ask for a consented extract and an explanation of how a local expression was translated.</p>
 <p>The <a href="https://www.unn.edu.ng/academics/faculties/education/igbo-linguistics/">University of Nigeria, Nsukka</a> lists Igbo linguistics as an area of study. Students there and at other institutions should follow their own course rules. No school endorsement is implied. See <a href="/guides/how-to-prove-you-wrote-an-essay-without-ai">how to document your writing process</a>.</p>
 <h2>Editors, publishers and translated Igbo</h2>
 <p>Keep the interview, first transcript and published version together when permission allows. Mark who corrected names and who translated direct speech. A blogger working with an elder’s account should check the interpretation of an idiom with the contributor before publishing. A newsroom should verify the facts even when a passage raises no flags.</p>
 <p>A human translation can be flagged, and generated writing can pass unnoticed. Compare the original with the translation sentence by sentence. Look for a condition that became a promise or a request that became an order. These errors matter even if both versions read smoothly.</p>
 <h2 id="accuracy">How accurate is the Igbo AI detector?</h2>
 <p>The software identifies Igbo and includes language-specific settings. We have no independent Igbo performance figure to report here. A useful evaluation would separate original, translated and edited work, document speaker varieties, and count missed generations and incorrect flags separately. An English-language study cannot supply those numbers for Igbo.</p>
 <h3>Understanding your results</h3>
 <p>Read Balanced first, then inspect passages that appear only in High-Sensitivity. For each highlight, write down one possible explanation and the evidence that would confirm it. If a quoted proverb accounts for the entire difference, examine the student’s interpretation of it. Keep both scores in the record without averaging them. Read about <a href="/guides/why-was-my-essay-flagged-as-ai">false positives</a>.</p>
 <h3>AI detection and plagiarism checks</h3>
 <div className="ig-compare"><div><b>Writing patterns</b><p>What resembles generated prose? Compare passages with notes and revisions.</p></div><div><b>Source matches</b><p>Where else does a phrase occur? Use the <a href="/plagiarism-checker">plagiarism checker</a> and examine the original attribution.</p></div></div>
 <IgboGuide/>
 <h2 id="faq">Frequently asked questions</h2>
 {faq.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}
 <h2 id="research">Research and further reading</h2>
 <p>These studies address different language tasks. None independently validates AIDetector.cx for Igbo.</p>
 <ul className="al-refs">{sources.map(([by,title,url,note])=><li key={url}>{by}. <a href={url}>{title}</a>. {note}</li>)}</ul>
 <h2>Related tools</h2>
 <p>For other editing tasks, explore the <a href="/grammar-checker">grammar checker</a>, <a href="/ai-summarizer">AI summarizer</a> and <a href="/citation-verifier">citation verification</a>. Check each tool’s language coverage separately. Read the <a href="/research">research library</a>, <a href="/privacy">privacy policy</a> and <a href="/terms">terms of service</a> before sharing sensitive material.</p>
 <div className="al-box"><h3>Ready to Check Your Igbo Writing?</h3><a className="al-action" href="#check">Check Igbo Text for AI ↑</a><p><a href="/african-language-ai-detector">Explore African Language AI Detectors</a> · <a href="/yoruba-ai-detector">Yoruba AI Detector</a> · <a href="/hausa-ai-detector">Hausa AI Detector</a> · <a href="/pidgin-ai-detector">Nigerian Pidgin AI Detector</a> · <a href="/swahili-ai-detector">Swahili AI Detector</a> · <a href="/amharic-ai-detector">Amharic AI Detector</a> · <a href="/zulu-ai-detector">Zulu AI Detector</a> · <a href="/afrikaans-ai-detector">Afrikaans AI detector</a></p></div>
 </article>
}
