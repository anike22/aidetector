import {Writing,Grammar,Classes,Compare,Dictionary,Regions} from './Tools';
import {faq} from './faq';
import {sources} from './sources';
import Native from './Native';

export default function Guide(){
 return <article className="al-guide al-block">
 <h2>What is a Swahili AI detector?</h2>
 <p>A Swahili AI detector reviews Kiswahili text for patterns associated with AI-generated writing. It can draw attention to sentences worth discussing. Grammatical agreement, regional vocabulary and a switch between languages can all affect what a reader sees in those patterns. The writer’s drafts and notes help explain how a particular draft developed.</p>
 <div className="al-box"><h3>Three things to keep beside the result</h3>
 <ul><li>The original passage, including its spelling and local expressions.</li><li>The task, interview or source that supplied the wording.</li><li>A draft showing a decision the writer made along the way.</li></ul>
 <a href="#examples">Explore Swahili Writing Examples</a> · <a href="#grammar">Explore Kiswahili Grammar</a> · <a href="#dictionary">Explore the Swahili Dictionary</a></div>
 <section id="how"><h2>How to check Swahili text for AI</h2>
 <div className="sw-pair">{[
 ['Keep the original','Copy a complete passage you have permission to share. Remove personal details and keep an untouched copy for comparison.'],
 ['Paste and inspect','Preserve word boundaries, dialogue and mixed-language phrases. If you uploaded a document, check that columns have not been interleaved.'],
 ['Choose Analyze Text','Follow the limits and prompts in the checker. You choose when to run it. The language exercises below never submit text.'],
 ['Read the highlights','Compare each highlighted sentence with its neighbours. Mark quotations, required phrases and places where the speaker changes.']
 ].map(([heading,text],i)=><div key={heading}><b className="al-label">0{i+1} · {heading}</b><p>{text}</p></div>)}</div>
 <a className="al-action" href="#check">Check Swahili Text for AI</a></section>
 <Writing/>
 <h2>Understanding Swahili and Kiswahili</h2>
 <p>Swahili and Kiswahili name the same Bantu language. In English, a course catalogue might say “Swahili”. Inside the classroom a teacher might say <span lang="sw">“Tufungue vitabu vya Kiswahili.”</span> The instruction means “Let’s open our Swahili books.” The two names tell you more about the language of the conversation than the kind of writing you are reading.</p>
 <p>Some people grow up speaking Kiswahili at home. Others learn it through school, work, travel or conversation with neighbours. A language used in government, a language taught as a subject and the language a writer chooses for a family story can be three different things. Ask about the audience before treating a change of register as unusual.</p>
 <Grammar/><Classes/><Compare/><Dictionary/>
 <h2>How AI detection works for Swahili writing</h2>
 <p>Language identification asks which language a passage resembles. The <a href="/detector">AI text detector</a> has a Swahili entry for that step. The assessment that follows uses general settings. Neither a language label nor an English rendering of the passage establishes how the original was composed.</p>
 <p>Researchers sometimes study how surprising a sequence of words is to a model. A familiar ending may be highly predictable because a speaker knows the proverb. In a timetable, the next line might be predictable because every service lists an origin and a destination. Predictability alone cannot distinguish these cases from generated prose. Read <a href="/guides/how-ai-detection-works">how AI detection works</a> for background on these measures.</p>
 <h2>Why Swahili grammar complicates a review</h2>
 <p>Consider <span lang="sw">“Watoto walifika. Waliketi. Walisubiri.”</span> The children arrived, sat down and waited. The first sentence names them. Each later verb can carry the subject information without repeating the noun. An English translator might combine all three actions into one sentence. A comparison of sentence lengths would then describe the translator’s choice as much as the original writer’s style.</p>
 <p>In the noun cards, select N–N. Cover the last word in each sentence. Both now read <span lang="sw">nyumba nzuri</span>. Only the verb reveals whether the writer means one house or several in this example. A reviewer who examines only the shared phrase loses that distinction. For a second exercise, try KI–VI and see how early you can tell the two sentences apart.</p>
 <Regions/>
 <h2>Kenyan and Tanzanian Swahili</h2>
 <div className="sw-pair"><div><b>Kenya · travel note</b><p lang="sw-KE">Nilisahau mwavuli wangu kwenye matatu.</p>I left my umbrella on the minibus.</div>
 <div><b>Tanzania · travel note</b><p lang="sw-TZ">Nilisahau mwavuli wangu kwenye daladala.</p>I left my umbrella on the minibus.</div></div>
 <p>The two English lines hide a choice the reporter might care about. If the speaker named a vehicle, preserving the original name can help someone follow up at the right terminus. In a short international summary, “minibus” may be enough. These are possible local choices, never a reliable test of nationality.</p>
 <h3>Regional varieties and the standard</h3>
 <p>Kiswahili Sanifu provides shared conventions for formal writing. Kiunguja is associated with Unguja, Kimvita with Mombasa, Kiamu with Lamu and Kipemba with Pemba Island. A school essay written in one of these places can still follow standard conventions. A performance recorded elsewhere can preserve features of the performer’s home variety.</p>
 <p>Research on Kivu Swahili describes particular grammatical patterns in eastern DR Congo. A finding from Kivu should not be extended to every speaker in Lubumbashi. When reviewing a transcription, record the place, audience and editorial decisions separately. Keep a locally familiar reader involved when pronunciation has been represented in writing.</p>
 <h3>Sheng and code-switching</h3>
 <p>Sheng is a changing urban form of multilingual communication strongly associated with Nairobi. Its vocabulary can signal familiarity and group membership. A single English term in an otherwise standard sentence is insufficient to label the passage Sheng. Look for the social setting and ask the intended readers how they interpret the expression.</p>
 <div className="sw-parts"><div><small>Swahili instruction</small><b lang="sw">Bonyeza</b>Press</div><div><small>Interface label</small><b>Save</b>Keep the exact label</div><div><small>Swahili timing</small><b lang="sw">sasa</b>now</div></div>
 <p>In this instruction the writer changes language to match a button. A teacher may do the same when describing a spreadsheet. Check the screen shown in class before asking a student to explain the switch.</p>
 <h3>Arabic vocabulary in Kiswahili</h3>
 <p>Words such as <span lang="sw">kitabu</span> and <span lang="sw">habari</span> have Arabic roots and are ordinary Kiswahili words. Watch what happens when one book becomes several. <span lang="sw">Kitabu</span> becomes <span lang="sw">vitabu</span> and the agreeing words change with it. A word’s history and its present grammatical behaviour answer different questions.</p>
 <h2>Comparing human and AI writing fairly</h2>
 <p>Suppose a teacher asks a class to describe the first rain after a dry month. A student might follow the outline on the board. A model given the same outline might follow it too. Both could begin by describing the sky. What would help you tell their drafting histories apart?</p>
 <div className="sw-pair"><div><b>Human writing · evidence to request</b><p>Look for a dated observation, the teacher’s instructions and the writer’s revisions. Ask why the writer moved a detail from the opening to the final paragraph.</p></div>
 <div><b>AI-drafted teaching example</b><p lang="sw">Mvua ilipoanza, tulitoa sufuria nje. Bomba letu lilikuwa limekauka wiki iliyopita.</p>When it began to rain we took pots outside. Our tap had run dry the previous week.</div></div>
 <p>The second example contains a concrete detail even though it was drafted with AI. The first card describes supporting evidence because we have no authenticated student submission to display. With permission, compare the student’s own early and late drafts instead of matching their prose to a stereotype.</p>
 <h2>Methali, ushairi and fasihi</h2>
 <figure className="al-box"><svg width="260" viewBox="0 0 270 75" role="img" aria-label="Three measures gradually filling with grain">{[1,2,3].map(n=><g key={n} transform={'translate('+(n*88-80)+' 3)'}><rect x="6" y={62-16*n} width="60" height={16*n} fill="#efb557"/><path d="M4 5V64H68V5" fill="none" stroke="#19486a" strokeWidth="5"/></g>)}</svg>
 <figcaption><b lang="sw">Haba na haba hujaza kibaba.</b> A little at a time fills a measure.</figcaption></figure>
 <p>In a savings lesson the proverb encourages small deposits. In a story about studying, the same words can encourage a child who reads one page a day. The surrounding scene gives the proverb its purpose. An exact match for the proverb tells you little about who created that scene.</p>
 <p>In <span lang="sw">ushairi</span>, or poetry, the audience may expect a returning line. In <span lang="sw">fasihi simulizi</span>, oral literature, a repeated response may belong to the listeners. Mark the refrain and read the changing lines separately. A transcript that removes speaker labels can make a group performance look like a single writer repeating a sentence.</p>
 <h2>Can ChatGPT, Gemini and Claude write Swahili?</h2>
 <p>Yes. The quality of a reply can vary with the model, instructions and subject. Ask a reader to check who is addressed, how time is expressed and whether a named source exists. A fluent answer can still put a meeting at the wrong hour. No result here establishes which of these tools, if any, contributed to a document.</p>
 <h2>Students and teachers reviewing an insha</h2>
 <p><strong>Give every student a chance to explain their work.</strong> A score is supporting information. A fair review starts with the assignment rules and gives the learner an opportunity to share drafts, notes or revision history.</p>
 <ol><li><b>Read the brief.</b> Which words did everyone receive in the prompt? Was a particular opening or conclusion required?</li>
 <li><b>Discuss a choice.</b> Ask why a particular character uses a proverb. Allow a written explanation as well as a conversation.</li>
 <li><b>Compare revisions.</b> Look for one change the student can connect to feedback or a source. Record any uncertainty before making a decision.</li></ol>
 <p>See <a href="/guides/how-to-prove-you-wrote-an-essay-without-ai">how to prove you wrote an essay</a> and the guide to <a href="/guides/why-was-my-essay-flagged-as-ai">AI detection false positives</a>. A writer using a shared school computer may have handwritten drafts instead of a complete digital history.</p>
 <h2>Journalists, publishers and translators</h2>
 <p>Separate the interview, transcription, translation and published copy. Who chose the headline? Who condensed the quotation? A repeated phrase may come from a press release used by several desks. Compare each claim with the recording or the original release. Use <a href="/citation-verifier">citation verification</a> to locate references, then read the source yourself.</p>
 <p>Translated Swahili can be flagged. Ask the translator for a glossary and an example of a sentence they rearranged. A repeated medical term may reflect a deliberate instruction to avoid synonyms. A newsroom should keep confidential recordings and source identities out of public checkers.</p>
 <section id="accuracy"><h2>Bias, accuracy and reading the result</h2>
 <p>Research on English learners has documented false positives in some detectors. The study linked below did not measure this checker on Swahili. Similarly, the MULTITuDE benchmark compares multiple languages but excludes Swahili. Neither source supports a percentage for a Kenyan essay or a Tanzanian news report.</p>
 <p>A useful evaluation would include independently documented human drafts, generated passages and edited translations matched by topic and length. It would report false alarms separately from missed generated material. A test of language identification, translation or news classification answers a different question. We have no independent Swahili-specific figure to report.</p>
 <h3>What should I do with the highlights?</h3>
 <p>Start with Balanced and compare High-Sensitivity if available. Both views concern the same submission. Agreement between them does not provide two independent witnesses. Where the views differ, read the marked passage with its source. Where neither highlights a problem, still verify claims and permissions. Explore <a href="/research">AI detection research</a> for related methods.</p></section>
 <h2>AI detection vs plagiarism detection</h2>
 <div className="sw-pair"><div><a href="/">AI detector</a><p>Which writing patterns deserve a closer reading? Compare the draft and the writer’s explanation.</p></div>
 <div><a href="/plagiarism-checker">Plagiarism checker</a><p>Where does wording overlap with another source? Check attribution, quotation and permission.</p></div></div>
 <p>Editing is a separate task. Keep a copy before using a <a href="/grammar-checker">grammar checker</a> or <a href="/ai-summarizer">AI summarizer</a>. Check language availability and assignment rules first. A summary is a new document and cannot stand in for the original in an authorship review.</p>
 <Native/>
 <section id="faq"><h2>Swahili AI checker FAQs</h2>{faq.map(([q,a],i)=><details key={q}><summary>{q}</summary><p>{a}</p>{i===32&&<a href="/privacy">Privacy policy</a>}</details>)}</section>
 <section id="research"><h2>Language and research references</h2>
 <p>These sources inform the explanations. The exercises and translations are editorial drafts awaiting fluent Kiswahili review. The cited institutions have not evaluated this checker here.</p>
 <ul>{sources.map(([org,title,note,url])=><li key={url}><a href={url}>{title}</a> · {org}<p>{note}</p></li>)}</ul></section>
 <h2>Related African language guides</h2>
 <p>Return to the <a href="/african-language-ai-detector">African language AI detector</a> directory or compare the <a href="/igbo-ai-detector">Igbo AI detector</a>, <a href="/yoruba-ai-detector">Yoruba AI detector</a>, <a href="/hausa-ai-detector">Hausa AI detector</a> and <a href="/pidgin-ai-detector">Nigerian Pidgin AI detector</a> guides. Explore the <a href="/amharic-ai-detector">Amharic AI detector</a>. Explore the <a href="/zulu-ai-detector">Zulu AI detector</a> for isiZulu examples. For more East African writing examples, see the <a href="/somali-ai-detector">Somali AI detector</a>. Compare noun classes in the <a href="/kinyarwanda-ai-detector">Kinyarwanda AI detector</a>. For Southern African compound words, try the <a href="/afrikaans-ai-detector">Afrikaans AI detector</a>. See how letter length works in the <a href="/luganda-ai-detector">Luganda AI detector guide</a>.</p>
 <div className="al-box"><h3>Ready to review your Kiswahili draft?</h3><a href="#check" className="al-action">Try the Free Kiswahili AI Detector</a></div>
 </article>
}
