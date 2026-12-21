import {Writing,Compare,Dictionary,Grammar,Regions} from './Tools';
import Native from './Native';
import {faq} from './faq';

const sources=[
 ["Nicholas Faraclas (2013)","https://apics-online.info/surveys/17","Nigerian Pidgin","Describes language history, communities and grammatical structure."],
 ["IFRA Nigeria (2017–2021)","https://ifra-nigeria.org/research/former-projects/183-naijasyncor-a-corpus-based-macro-syntactic-study-of-naija-nigerian-pidgin","NaijaSynCor","Documents the organisation of spoken Naija across settings."],
 ["Caron et al. (2019)","https://aclanthology.org/W19-7803/","A Surface-Syntactic UD Treebank for Naija","Shows how researchers annotate the structure of utterances."],
 ["Lin et al. (2024)","https://aclanthology.org/2024.lrec-main.1006/","Modeling Orthographic Variation Improves NLP Performance for Nigerian Pidgin","Studies spelling variation in natural language processing."],
 ["Ndubuisi-Obi et al. (2019)","https://aclanthology.org/P19-1625/","Wetin dey with these comments? Modeling Sociolinguistic Factors Affecting Code-switching Behavior in Nigerian Online Discussions","Connects online language choice with social circumstances."],
 ["Muhammad et al. (2022)","https://aclanthology.org/2022.lrec-1.63/","NaijaSenti: A Nigerian Twitter Sentiment Corpus for Multilingual Sentiment Analysis","Provides social media material for sentiment analysis."],
 ["Nwafor et al. (2025)","https://aclanthology.org/2025.loresmt-1.6/","Fostering Digital Inclusion for Low-Resource Nigerian Languages: A Case Study of Igbo and Nigerian Pidgin","Examines translation involving Igbo and Nigerian Pidgin."],
 ["Adelani et al. (2025)","https://aclanthology.org/2025.findings-naacl.85/","Does Generative AI speak Nigerian-Pidgin?: Issues about Representativeness and Bias for Multilingualism in LLMs","Investigates how well widely available data represents Naija."],
 ["Maltais et al. (2026)","https://aclanthology.org/2026.emnlp-main.665/","NaijaS2ST: A Multi-Accent Benchmark for Speech-to-Speech Translation in Low-Resource Nigerian Languages","Examines speech translation across accents."],
 ["Asabe Usman Kabir (2025)","https://www.naijastudies.com/journals/Asabe%20Usman%20KABIR%20-%20Translating%20and%20Interpreting%20Implied%20Messages%20in%20Nigerian%20Pidgin%20Proverbs.pdf#page=10","Translating and Interpreting Implied Messages in Nigerian Pidgin Proverbs","Discusses the advice conveyed by familiar sayings."],
 ["Macko et al. (2023)","https://aclanthology.org/2023.emnlp-main.616/","MULTITuDE: Large-Scale Multilingual Machine-Generated Text Detection Benchmark","Benchmarks machine-generated text detection across languages."],
 ["Al Ali et al. (2026)","https://aclanthology.org/2026.eacl-srw.20/","Different Time, Different Language: Revisiting the Bias Against Non-Native Speakers in GPT Detectors","Revisits fairness questions for English-language detectors."],
 ["UNESCO (2023)","https://www.unesco.org/en/articles/guidance-generative-ai-education-and-research","Guidance for generative AI in education and research","Discusses responsible use and learner privacy."]
];

function Steps({items}:{items:string[][]}){
 return <ol className="al-flow">{items.map(([label,text],i)=><li key={label}>
 <svg height="36" width="44" aria-hidden="true"><path fill="#155f53" d="M0 8Q0 0 8 0H36Q44 0 44 8V21Q44 28 36 28H18L8 36V28Q0 28 0 21Z"/><text x="22" y="20" fill="white" textAnchor="middle">{i+1}</text></svg>
 <b>{label}</b>{text}</li>)}</ol>
}
export default function Guide(){
 return <article className="al-guide al-block">
 <div className="al-label">A reader’s guide · December 2026</div>
 <h2>What is a Nigerian Pidgin AI detector?</h2>
 <p>A Nigerian Pidgin AI detector is a tool for reviewing Naijá writing for patterns associated with generated text. This page pairs a general multilingual checker with examples of local grammar, spelling and conversation. It has no dedicated Pidgin profile, so treat highlights as questions for the writer.</p>
 <h3>Key takeaways</h3>
 <div className="al-key">
 <p><b>Keep the conversation</b>“How far?” can greet someone or ask about an overdue delivery.</p>
 <p><b>Read the small words</b>Don and go can put the same action on opposite sides of the present.</p>
 <p><b>Check the process</b>A dated draft can explain a phrase that a highlight leaves unexplained.</p></div>
 <section id="how"><h2>How to check Nigerian Pidgin text for AI</h2>
 <Steps items={[
 ['Choose one writer','Select a complete passage. Remove private details and get permission before sharing anyone else’s words.'],
 ['Keep their wording','Paste the passage or use Upload. Check quotations and spelling against the source. Choose Detect AI.'],
 ['Read the exchange','Compare both modes. Ask what the writer was answering and which words came from another person.']
 ]}/>
 <p><a className="al-action" href="#check">Check Pidgin Text for AI</a></p>
 <a href="#examples">Explore Nigerian Pidgin Examples</a> · <a href="#naija-pidgin">Read This Explanation for Naija Pidgin</a></section>
 <Writing/>
 <section id="language"><h2>Understanding Nigerian Pidgin</h2>
 <p>Nigerian Pidgin, also called Naijá, is an English-based contact language with its own grammatical patterns. Many people grow up speaking it at home. Others learn it from friends, colleagues, radio and everyday trade. The same person may write a proposal in English and discuss it with a team in Pidgin.</p>
 <p>Imagine a customer asking when a package will arrive. <span lang="pcm">“I don send am”</span> reports a completed action. <span lang="pcm">“I go send am”</span> makes a commitment. The difference matters to someone waiting for a dispatch rider. An editor who overlooks that one word can turn a promise into a receipt.</p></section>
 <Compare/><Dictionary/><Grammar/>
 <h2 id="method">How AI detection works for Nigerian Pidgin</h2>
 <p>Researchers sometimes measure how surprising a sequence of words is to a language model. Perplexity describes that uncertainty. A station identification can be easy to predict because it follows a familiar script. A personal nickname may surprise a model even when everyone in the group knows it.</p>
 <p>Another research concept, burstiness, concerns how patterns cluster or vary. A comedian may alternate short replies with one long explanation to delay the punchline. A customer service agent might follow a fixed sequence with every caller. Their work creates different rhythms before any writing software enters the picture.</p>
 <p>These ideas introduce a research area. For more detail, read <a href="/guides/how-ai-detection-works">how AI detection works</a>. Our <a href="/detector">AI text detector</a> has general multilingual features. A language label cannot tell you whether a particular line is idiomatic Naijá.</p>
 <h2>Why Nigerian Pidgin is challenging to assess</h2>
 <table><thead><tr><th scope="col">What the reader sees</th><th scope="col">What may be missing</th></tr></thead><tbody>
 <tr><td>A one-line reply</td><td>The previous question supplies the subject, the object or even the joke.</td></tr>
 <tr><td>The same greeting in every post</td><td>A presenter may use a signature opening that listeners expect.</td></tr>
 <tr><td>Two spellings for one word</td><td>The writer may be quoting a second person or typing on a different device.</td></tr>
 <tr><td>Sudden formal English</td><td>The message may reproduce a bank notice, course title or instruction verbatim.</td></tr>
 </tbody></table>
 <Regions/>
 <h3>Regional variation and the audience</h3>
 <p>In the Niger Delta, a family story may depend on words familiar to three generations. A presenter retelling it for a Lagos audience could explain a place name. A student abroad might add a gloss for a friend unfamiliar with the family’s usage. Each version reveals something about the intended reader.</p>
 <h2 id="spelling">When the spelling changes</h2>
 <p>Compare <span lang="pcm">“Wetin you dey find?”</span> with <span lang="pcm">“Wetin u de find?”</span> Both can ask what someone is looking for. In the second version, one letter stands for a pronoun and the spelling of dey is shorter. A search for an exact phrase may miss the connection.</p>
 <p>Lin and colleagues studied how variation affects language processing. For an editor, a practical response is to preserve the source and record which spelling choices belong to the publication. A writer’s consistency with a house style cannot establish how the first draft was made.</p>
 <h2 id="switching">Nigerian Pidgin and code-switching</h2>
 <figure className="al-box"><div className="al-switch"><span lang="pcm">Dem say make we click</span><span>Save as draft</span><span lang="pcm">before we close am.</span></div>
 <figcaption>“They told us to click Save as draft before closing it.” The middle words reproduce a button label.</figcaption></figure>
 <p>Compare this instruction with the Igbo, Yoruba and Hausa greetings in the workshop. A speaker may choose a greeting to recognise someone’s background. A trainer may keep a button label unchanged because the learner must find it on a screen. Both passages move between languages for different reasons.</p>
 <h3>Nigerian slang and shared vocabulary</h3>
 <p><a href="https://punchng.com/japa-agbero-eba-17-other-nigerian-words-added-to-oxford-dictionary/">Reporting on Nigerian additions to the Oxford English Dictionary</a> includes <span lang="pcm">japa</span>. In a conversation about a visa, it may refer to moving abroad. Among friends leaving a noisy venue it could be a playful call to leave. The expression travels between languages, and a glossary can capture only part of that range.</p>
 <h2>Human-written and AI-generated Nigerian Pidgin</h2>
 <p>Kabir records the saying <span lang="pcm">“Head wey no wan think go carry load.”</span> It links failure to plan with the effort that follows. Compare this AI-drafted reminder, <span lang="pcm">“Check the address before you carry the bags go.”</span> Both can warn someone to plan a trip. The proverb lets the listener infer the advice. The reminder names the action.</p>
 <p>The publication documents the saying’s circulation. It cannot identify who quoted it yesterday. Similarly, knowing how the reminder was drafted here does not make direct instructions a signature of AI writing.</p>
 <h3>Can ChatGPT, Gemini and Claude write Nigerian Pidgin?</h3>
 <p>All three can attempt a Pidgin draft. Ask a reader familiar with the intended audience to explain it without seeing the prompt. Check the time of the action, who owes whom a reply and whether a joke sounds affectionate or insulting. Adelani and colleagues found differences between Naija and broader West African publishing material in their study. A fluent response can still miss a local distinction.</p>
 <h2 id="messages">Can you check a WhatsApp message?</h2>
 <p>You can paste text you are allowed to share. The checker has no connection to a WhatsApp inbox. Suppose a message reads <span lang="pcm">“I don do am.”</span> It could confirm a payment, a booking or a favour. The missing question matters more than the wording of the reply.</p>
 <p>Do not send an entire private thread to supply context. Ask the sender what they meant. If the question concerns an unexpected payment request, confirm it through a contact method you already trust. An AI score cannot authenticate an account.</p>
 <h3>Social media captions, skits and voice notes</h3>
 <p>A creator might record a skit in Pidgin, subtitle it in English and post a caption containing a line from the audience. Keep those three sources distinct. A laughing emoji can soften a complaint or signal disbelief. The audio may tell you whether the speaker paused for a response. Plain text loses that timing.</p>
 <p>If you transcribed a voice note, compare names, numbers and repeated words with the recording. Record whether a person or software produced the transcript. The writing checker sees only the text supplied to it.</p>
 <h2 id="school">A classroom review for students and teachers</h2>
 <p>Imagine a class turning a formal school circular into a radio announcement for parents. Every pupil must give the same date and venue. Ask how the pupil chose a greeting, where they explained the fee and why they repeated the deadline.</p>
 <Steps items={[
 ['Read the task','Identify required wording and agree which translation, editing and generation tools the rules allow.'],
 ['Ask for one change','Compare a draft with the final announcement. Invite the student to explain a decision in their own words.'],
 ['Give a response','Document the evidence, any uncertainty and how the writer can challenge a decision.']
 ]}/>
 <p>Students can use <a href="/guides/how-to-prove-you-wrote-an-essay-without-ai">this guide to documenting an essay</a>. Teachers can review <a href="/guides/why-was-my-essay-flagged-as-ai">AI detection false positives</a> before taking action.</p>
 <h2>Journalists, publishers and translated stories</h2>
 <p>Save the recording, first transcript, edited story and headline separately. If a source said <span lang="pcm">“Dem fit open road tomorrow”</span>, a headline saying “Road opens tomorrow” loses the uncertainty. Ask who confirmed the opening. A flag on the sentence would never resolve that reporting question.</p>
 <p>Use <a href="/citation-verifier">citation verification</a> to investigate references. Open the original publication before quoting it. Keep an English caption edited with a <a href="/grammar-checker">grammar checker</a> and any working notes from an <a href="/ai-summarizer">AI summarizer</a> separate from source quotations.</p>
 <h3>Can translated Pidgin be flagged?</h3>
 <p>Yes. A translator might repeat the same local term throughout a public notice to prevent confusion. Compare the source and the translation line by line. Identify any additions for listeners who need a landmark or a local explanation. A score cannot separate the work of a translator, editor and original reporter.</p>
 <h2>Other West African contact languages</h2>
 <p>Nigerian Pidgin, Ghanaian Pidgin English, Cameroon Pidgin English and Krio in Sierra Leone have distinct histories and communities. Recognising shared vocabulary gives a reader a starting point. It does not make a Nigerian usage note a rule for another language. For cross-border reporting, ask a reader from each intended audience to check the quotation and gloss.</p>
 <section id="accuracy"><h2>How accurate is AI detection for Nigerian Pidgin?</h2>
 <p>No independent Nigerian Pidgin figure is available for this checker. A useful study would compare documented human writing and generated passages of similar length on the same topics. A collection of edited news alone would leave unanswered questions about family messages, captions, translation and campus conversations.</p>
 <p>Researchers would need to record spelling choices and language mixtures, count original work incorrectly flagged and count generated work missed. Sentiment analysis, speech transcription and translation studies answer different questions.</p>
 <h3>Reading your results</h3>
 <p>Choose one highlighted line and identify who supplied the words. If only High-Sensitivity marks it, review its role in the passage. If both modes mark it, remember they read the same evidence. If neither does, you still need to verify the facts and any borrowed material.</p></section>
 <h2>AI detection and plagiarism checks</h2>
 <table><thead><tr><th scope="col">Tool</th><th scope="col">Follow-up question</th></tr></thead><tbody>
 <tr><td><a href="/">AI detector</a></td><td>What drafting choices might explain the highlighted language?</td></tr>
 <tr><td><a href="/plagiarism-checker">Plagiarism checker</a></td><td>Does matching wording come from a credited source, shared saying or unacknowledged passage?</td></tr>
 </tbody></table>
 <Native/>
 <section id="faq"><h2>Pidgin AI checker FAQs</h2>{faq.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>
 <section id="research"><h2>Research and further reading</h2>
 <p>These publications inform the language guide and review process. None reports a Nigerian Pidgin benchmark for this checker.</p>
 <ul className="al-refs">{sources.map(([by,href,title,note])=><li key={href}>{by}. <a href={href}>{title}</a>. {note}</li>)}</ul>
 <a href="/research">AI detection research</a></section>
 <h2>Related language guides</h2>
 <p><a href="/african-language-ai-detector">Explore African Language AI Detectors</a>. For the languages used in our mixed examples, visit the <a href="/igbo-ai-detector">Igbo AI detector</a>, <a href="/yoruba-ai-detector">Yoruba AI detector</a> and <a href="/hausa-ai-detector">Hausa AI detector</a> guides. · <a href="/swahili-ai-detector">Swahili AI Detector</a> · <a href="/amharic-ai-detector">Amharic AI Detector</a> · <a href="/zulu-ai-detector">Zulu AI Detector</a> · <a href="/afrikaans-ai-detector">Afrikaans AI detector</a></p>
 <div className="al-box"><h3>Ready to Check Your Nigerian Pidgin Writing?</h3><a className="al-action" href="#check">Try the Free Pidgin AI Detector</a><small>Current limits apply to the general checker. See the <a href="/terms">terms of use</a>.</small></div>
 </article>
}
