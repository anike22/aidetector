import type {ReactNode} from 'react';
import {faq} from './faq';

function Table({rows}:{rows:string[][]}){
  return <table><thead><tr>{rows[0].map(cell=><th scope="col" key={cell}>{cell}</th>)}</tr></thead>
    <tbody>{rows.slice(1).map(([label,...cells])=><tr key={label}><th scope="row">{label}</th>{cells.map((cell,i)=><td key={i}>{cell}</td>)}</tr>)}</tbody></table>
}
function Flow({children}:{children:ReactNode[]}){
  return <ol className="al-flow">{children.map((child,i)=><li key={i}><svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="12" fill="#343b99"/><text x="13" y="18" textAnchor="middle" fill="white" fontSize="14">{i+1}</text></svg>{child}</li>)}</ol>
}
export default function Guide(){
 return <article className="al-guide al-block">
 <header><div className="al-label">Field guide · AIDetector.cx Editorial Team</div>
 <small>Prepared <time dateTime="2026-12-19">19 December 2026</time> · English edition</small></header>
 <h2>What is an African language AI detector?</h2>
 <p>An African language AI detector examines writing in African languages for patterns associated with generated text. It estimates how a passage reads. It cannot tell who held the pen, which tools a translator used or whether an assignment followed a particular rule.</p>
 <p>Consider a health notice written in Hausa, translated into English and shortened for radio. All three versions might share a sequence of instructions. A repeated phrase could reflect the need to give listeners an exact dose or a consistent time. The first question for an editor is which parts were required to stay the same.</p>
 <div className="al-box"><h3>Key takeaways</h3><ul>
 <li>Check the language and script before interpreting a result. A directory entry may be educational only.</li>
 <li>Preserve the submitted version, including spelling, tone marks and changes of language.</li>
 <li>Use highlighted sentences to choose questions for a reader. Drafts and source notes can answer questions a score cannot.</li></ul></div>
 <h2 id="how">How to check African-language text for AI</h2>
 <Flow><span><b>Copy the original.</b> Choose a complete passage you may share. Save a separate copy for notes.</span>
 <span><b>Paste and compare.</b> Check the first and last lines, paragraph breaks and a few marked letters.</span>
 <span><b>Select Detect AI.</b> Follow the allowance and word counter shown in the detector panel.</span>
 <span><b>Read both modes.</b> Compare Balanced with High-Sensitivity. Record where their interpretations differ.</span>
 <span><b>Inspect sentences.</b> Read the paragraph around each highlight. Identify headings, quotations and repeated instructions.</span>
 <span><b>Check the context.</b> Ask what changed during translation, proofreading or formatting. Keep unresolved questions open.</span></Flow>
 <p>When copying a scanned PDF, select one line that includes a name and compare it character by character. If the text comes out in a different order, stop there. A scan of a two-column newspaper can interleave two unrelated stories. Correct the extraction before assessing either writer.</p>
 <a className="al-action" href="#check">Analyze Your Writing ↑</a>
 <h2>African languages and AI detection</h2>
 <p>Language identification asks what language the text resembles. Calibration determines how a detector interprets signals for that language. Independent evaluation requires a separate set of examples with documented origins. Finding a language in the first two categories cannot establish the third.</p>
 <h3>Igbo AI detection</h3>
 <p>Igbo is tonal. A writer may leave tone unmarked while preserving vowel distinctions such as <span lang="ig">i</span> and <span lang="ig">ị</span>. In an interview transcript, a speaker may use a local expression and then supply an English technical term. Ask whether a transcriber standardised the dialect or kept the speaker’s words. Compare the quotation with the recording when consent permits.</p>
 <h3>Yoruba AI detection</h3>
 <p>A Yoruba reader may supply missing tones from context in a chat. A teaching text can mark them much more consistently. Regional vocabulary also varies. A comparison between a chat message and a carefully edited lesson therefore mixes several differences at once. Use examples from a similar setting when asking how a writer usually expresses an idea.</p>
 <figure className="al-box"><div className="al-glyph"><span lang="yo">Yorùbá</span> → <span lang="yo">Yoruba</span> · <span lang="yo">ọ</span> → <span lang="yo">o</span></div>
 <figcaption>The first change removes tone marks. The second removes a dot that distinguishes a vowel. A search box can ignore marks for convenience while the source document retains them.</figcaption></figure>
 <h3><a href="/hausa-ai-detector">Hausa AI detection</a></h3>
 <p>Hausa has a Latin writing tradition called Boko and an Arabic-script tradition called Ajami. The <a href="https://sites.bu.edu/nehajami/the-four-languages/hausa/">Boston University Ajami project</a> documents examples of both. A catalogue may contain a Latin transcription beside a handwritten original. Record which one you received. Transliteration involves choices about spelling and word boundaries, even when the message remains the same.</p>
 <h3>Swahili AI detection</h3>
 <p>A single Kiswahili verb can carry information about who acted, when and on whom. English may distribute that information across several words. Regional vocabulary and borrowed terms also differ between a classroom exercise and a market interview. Check a recurring verb in context before deciding whether it represents needless repetition. Explore the <a href="/swahili-ai-detector">Swahili AI detector</a>.</p>
 <h3>Nigerian Pidgin AI detection</h3>
 <p>A presenter may alternate between Nigerian Pidgin and English to address listeners directly, quote an official or deliver a punchline. A typist may choose one spelling for the same spoken expression throughout the transcript. That consistency tells you about the typist’s decisions. Keep the script and the broadcast transcript separate.</p>
 <h3>Amharic AI detection</h3>
 <p>Amharic uses Ethiopic writing. A change in a character can change the vowel associated with a consonant. Word forms also carry grammatical information. If an export displays boxes, compare it on a device with an Ethiopic font before changing the text. The file may contain the right characters even when the screen cannot show them. Explore the <a href="/amharic-ai-detector">Amharic AI detector</a> or compare vowel length in the <a href="/somali-ai-detector">Somali AI detector</a>.</p>
 <h3>Zulu and Xhosa AI detection</h3>
 <p>In isiZulu and isiXhosa, a verb can include several grammatical elements within one written word. Counting spaces gives a poor basis for comparing these passages with English translations. Ask a reader to identify where a clause begins and ends. Both languages are included here for learning, without a dedicated detector profile. Explore the <a href="/zulu-ai-detector">Zulu AI detector</a> for isiZulu examples. Follow subject agreement in the <a href="/xhosa-ai-detector">Xhosa AI detector</a>. Try the <a href="/kinyarwanda-ai-detector">Kinyarwanda AI detector</a> for agreement in Great Lakes writing. For Southern African compound words, try the <a href="/afrikaans-ai-detector">Afrikaans AI detector</a>. See how letter length works in the <a href="/luganda-ai-detector">Luganda AI detector guide</a>.</p>
 <figure className="al-box"><div className="al-glyph"><bdi lang="ha">Hausa</bdi> · <bdi lang="am">አማርኛ</bdi> · <bdi lang="ar">العربية</bdi></div><figcaption>Language names shown in Latin, Ethiopic and Arabic scripts. A shared script can serve many languages.</figcaption></figure>
 <h2 id="challenges">Why can a multilingual passage be difficult to assess?</h2>
 <p>Different writing traditions raise different questions. Use this checklist to decide which evidence to gather before interpreting a flag. Each row describes a possibility to investigate. None predicts the direction of a score.</p>
 <Table rows={[
 ['Challenge','What can change','What to inspect'],
 ['Limited datasets','A study may contain news but no student essays.','Check the genres, dates and languages in its test set.'],
 ['Dialect diversity','Local expressions may be rare in standard editions.','Ask a reader from the relevant speech community.'],
 ['Missing diacritics','Distinct spellings can become identical.','Compare the original with the exported text.'],
 ['Code-switching','Vocabulary can change suddenly with the audience.','Mark speaker changes and direct quotations.'],
 ['Tone','The intended reading may depend on an unmarked tone.','Read the surrounding sentence with a fluent speaker.'],
 ['Multiple scripts','Transliteration can alter spacing and punctuation.','Identify the original script and the transcription method.'],
 ['Translation','A translator may standardise repeated terminology.','Ask for the glossary and a draft translation.'],
 ['Cultural expressions','A familiar saying may recur across unrelated works.','Check its conventional wording and local use.'],
 ['Academic formats','Required structures can look unusually regular.','Compare the rubric and supplied model answer.'],
 ['Short passages','One phrase can dominate a small sample.','Review a longer connected passage where possible.']
 ]}/>
 <h2>How AI detection works across languages</h2>
 <p>Many natural language processing systems divide text into smaller pieces called tokens. Depending on the system, a token might represent a word, part of a word or punctuation. Two translations conveying the same information can produce quite different sequences. A comparison based on average token counts needs to account for that difference.</p>
 <p>Perplexity describes how surprising a sequence is to a particular language model. Burstiness is often used more loosely to describe variation, such as a mix of long and short sentences. Neither is an authorship test. A familiar greeting can be easy to predict, and a human editor can deliberately vary the rhythm of a speech.</p>
 <p>Other research looks at vocabulary diversity, recurring structures and whether ideas remain consistent across sentences. A technical manual may repeat a precise term because a synonym would create ambiguity. These are general research concepts. For product details, read the <a href="/research/dual-engine-detection-methodology">AIDetector.cx methodology</a>. The two modes examine the same submission, so agreement is still evidence from one tool.</p>
 <h2>AI detection and African code-switching</h2>
 <p>Code-switching means alternating between languages or varieties within a conversation or document. A borrowed word may already be ordinary vocabulary for a community. A longer switch can signal a change in audience, voice or subject. <a href="https://aclanthology.org/P19-1625/">Research on Nigerian online discussions</a> examines social factors behind these choices. A model looking only at the final text lacks much of that context.</p>
 <figure className="al-box"><div className="al-switch"><span>Local introduction</span><span>Quoted policy</span><span>Local explanation</span></div><figcaption>A radio script may change language twice while one presenter speaks. Annotate the source of the middle passage before reviewing the surrounding commentary.</figcaption></figure>
 <p>These invented situations illustrate review questions. They make no claims about how often a community writes this way.</p>
 <Table rows={[
 ['Language pair','Possible reason for the switch','Question for the reviewer'],
 ['Igbo and English','A student explains fieldwork in Igbo but quotes the English survey question.','Does the quotation match the questionnaire?'],
 ['Yoruba and English','A parent repeats a school’s English deadline inside a Yoruba message.','Which wording came directly from the notice?'],
 ['Hausa and English','A reporter reads a ministry title in English during a Hausa bulletin.','Is the title fixed by the official release?'],
 ['Swahili and English','A tutor keeps software menu labels in English during a Kiswahili lesson.','Do those labels match the interface?'],
 ['Pidgin and English','A host changes register to invite callers after a formal summary.','Did the audience or speaker change?'],
 ['French and Wolof','A letter quotes an administrative decision in French before explaining it in Wolof.','Where does the author’s interpretation begin?'],
 ['Arabic and Somali','A writer quotes an Arabic passage within a Somali reflection.','Were the quotation and translation supplied together?']
 ]}/>
 <p>Try a three-column annotation on a copy. Record the exact phrase, the likely source and what remains uncertain. For a classroom text, a row might read “assessment criteria”, “assignment sheet”, “was the whole sentence supplied?” That last question prevents a reviewer from treating an entire paragraph as borrowed because two words are familiar.</p>

 <h2>AI-generated and human-written content can look alike</h2>
 <p>These short examples were generated for this guide. They illustrate why surface style alone cannot establish human authorship. None is a detector result or an authentic quotation from a named person.</p>
 <Table rows={[
 ['Setting','Illustrative line','More useful evidence'],
 ['Academic essay','“The second survey covered only households near the road.”','Look at the sampling plan and the field notebook.'],
 ['Personal story','“I kept the bus ticket inside my maths book until the ink faded.”','Ask how the memory connects to the next scene.'],
 ['Cultural narrative','“At this point my aunt interrupts and tells a different ending.”','Check who supplied each version and agreed to publication.'],
 ['Traditional proverb','“My grandfather ended the meeting with a familiar saying.”','Ask for the saying in its original language and its meaning there.'],
 ['Journalism','“The ferry resumed service shortly after noon.”','Compare the dispatch with the reporter’s time-stamped notes.'],
 ['Business email','“Please confirm the quantity before we release the order.”','Check whether the sentence comes from a standard template.'],
 ['Translated article','“The committee agreed to revisit the proposal.”','Compare the strength of the verb with the original minutes.'],
 ['Social media','“New venue. Same time. Tell the others.”','Check earlier announcements. This fragment alone offers little evidence.']
 ]}/>
 <h2>Can ChatGPT, Gemini and Claude write African languages?</h2>
 <p>Yes, these systems can produce text in some African languages. The practical question is whether a particular system can handle the task and variety you need. <a href="https://help.openai.com/en/articles/6742369-how-can-i-use-the-openai-api-with-text-in-different-languages">OpenAI describes multilingual generation</a>, <a href="https://support.google.com/gemini/answer/13575153?hl=en">Google lists Swahili for Gemini on the web</a> and <a href="https://platform.claude.com/docs/en/build-with-claude/multilingual-support">Anthropic documents Claude’s multilingual capabilities</a>. A product language list cannot establish the quality of a medical translation or a regional joke.</p>
 <p>For a public notice, give a fluent reviewer the original and the proposed translation separately. Ask them to extract the date, location, eligibility conditions and action required from each. If the two lists differ, resolve the meaning before publishing. Smooth grammar can hide a reversed condition or a missing exception.</p>
 <h2>Students and universities across Africa</h2>
 <blockquote>AI detection results should be treated as supporting information. They should never independently determine academic misconduct or establish authorship.</blockquote>
 <p>The same review method can serve a dissertation in Nigeria or Ghana, a bilingual teaching exercise in Kenya or Tanzania and an interview project in Uganda or Rwanda. Start with the actual course rules. Some assessments permit proofreading but require disclosure of translation. Others assess the translation itself. Establish which skill the assignment measures before asking what assistance was allowed.</p>
 <p>In South Africa, Ethiopia, Cameroon or Senegal, a student might collect notes in one language and submit a report in another. Ask for a short explanation of one translation decision and one change made after feedback. For examination preparation, distinguish a practice answer produced with assistance from work submitted under examination rules. Never assume a national policy from the country alone.</p>
 <Flow><span><b>Read the rule.</b> Identify permitted help and disclosure requirements.</span><span><b>Review the work.</b> Compare relevant passages with dated notes and drafts.</span><span><b>Hear the writer.</b> Invite an explanation and document the decision and appeal route.</span></Flow>
 <h2>Writers, publishers and translators</h2>
 <p>A practical editorial record can be as simple as one line per source. Record who collected the material, the language used, whether it was translated, who edited it and which version was approved. A newsroom can use that record to distinguish the wording of a wire service from the reporting added by a local correspondent.</p>
 <p>For a cultural archive, clarify permission to quote, translate and store the material. For a business or agency, identify standard legal wording before assessing the creative sections. Bloggers and researchers should verify links and quotations directly. Never upload protected interviews, unpublished findings or identifiable records merely to settle a suspicion about style.</p>
 <h2>Are AI detectors biased against African writers?</h2>
 <p>A false positive can carry a serious cost, especially when a reviewer expects one variety of academic English. Liang and colleagues found that several detectors misclassified essays by non-native English writers in the English samples they studied. Their design does not establish an error rate for African writers, or for writing in Igbo, Yoruba or any other African language.</p>
 <p>To investigate a local concern, compare work from the same assignment type. Record whether editing, translation or a required outline shaped the text. Have reviewers read material without seeing a score first. Otherwise a high number can anchor their interpretation of ordinary choices such as short sentences. See the <a href="/guides/ai-detector-bias-non-native-english-writers">guide to bias in English-language review</a>.</p>
 <h2>How accurate is AI detection for African languages?</h2>
 <p>There is no single figure that answers this across languages. Look for an evaluation that identifies who produced the examples, the scripts and genres represented, the tools used to generate text and how edited or mixed documents were classified. A benchmark of unedited news articles cannot tell a school how the tool behaves on translated essays.</p>
 <p>Ask for two counts separately. How many known human texts were flagged? How many known generated texts went unnoticed? Each needs its own denominator. A test with many examples of one language and very few of another can conceal important differences in a combined average. Check whether the test includes the language you plan to use before citing it.</p>
 <h2>AI detection vs plagiarism detection</h2>
 <Table rows={[
 ['Question','AI detection','Plagiarism detection'],
 ['What does it examine?','Patterns associated with generation.','Overlap with accessible sources.'],
 ['Newly generated paragraph','May show familiar statistical patterns.','May have no matching source.'],
 ['Copied human paragraph','May read as ordinary human prose.','May match a published passage.'],
 ['Translation','Patterns can change after editing.','Matches depend on sources and cross-language capabilities.'],
 ['What should a reviewer do?','Ask about the writing process.','Check attribution, quotation boundaries and permission.']
 ]}/>
 <p>For a disputed quotation, start with the <a href="/plagiarism-checker">plagiarism checker</a> and read the source. A match may be correctly cited. For a dispute about permitted assistance, start with the policy and the draft history. Both investigations require judgement.</p>
 <h2>The future of African languages and AI</h2>
 <p>For a language community, a useful dataset starts with decisions about whose words may be included, which spelling conventions to record and how contributors can correct mistakes. A collection of digitised stories can preserve local vocabulary while still excluding private material from reuse. Permission to read a story online does not automatically grant permission to train a model on it.</p>
 <p>African-led collaborations such as Masakhane have built resources for tasks including recognising names in text. The <a href="https://aclanthology.org/venues/africanlp/">AfricaNLP workshop</a> and the <a href="https://au.int/en/african-academy-languages-acalan">African Academy of Languages</a> offer different starting points for technical research and language policy. A useful next contribution from a university would be a consented collection of drafts, translations and revisions with clear origins. That would help researchers study the difference between a writer’s choices and an editor’s changes.</p>
 <h2 id="faq">Frequently asked questions</h2>
 {faq.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}
 <h2 id="research">Research and references</h2>
 <ul className="al-refs">{[
 ['https://aclanthology.org/P19-1625/','Ndubuisi-Obi et al. (2019)','Wetin dey with these comments? Modeling Sociolinguistic Factors Affecting Code-switching Behavior in Nigerian Online Discussions','Examines the social context of language choice in online interaction.'],
 ['https://aclanthology.org/2022.emnlp-main.298/','Adelani et al. (2022)','MasakhaNER 2.0: Africa-centric Transfer Learning for Named Entity Recognition','Documents multilingual resources for identifying names, a different task from authorship review.'],
 ['https://aclanthology.org/2022.coling-1.382/','Alabi et al. (2022)','Adapting Pre-trained Language Models to African Languages via Multilingual Adaptive Fine-Tuning','Studies adaptation across African languages and tasks, including named entity recognition.'],
 ['https://aclanthology.org/2023.emnlp-main.616/','Macko et al. (2023)','MULTITuDE: Large-Scale Multilingual Machine-Generated Text Detection Benchmark','Compares detection across languages and generators. Its results apply to its stated test conditions.'],
 ['https://doi.org/10.1016/j.patter.2023.100779','Liang et al. (2023)','GPT detectors are biased against non-native English writers','Reports false positives in English essays and motivates careful human review.'],
 ['https://www.unesco.org/en/articles/guidance-generative-ai-education-and-research','UNESCO (2023)','Guidance for generative AI in education and research','Discusses privacy, human agency and linguistic diversity in education.']
 ].map(([url,who,title,note])=><li key={url}>{who}. <a href={url}>{title}</a>. {note}</li>)}</ul>
 <h2>Related tools and policies</h2>
 <p>Open the <a href="/detector">full AI text detector</a> or compare a passage with the <a href="/plagiarism-checker">source matching tool</a>. Before sharing material, review the <a href="/privacy#data-retention">privacy and retention policy</a> and <a href="/terms">terms of service</a>.</p>
 <div className="al-box"><h3>Ready to Check Your Text?</h3><a href="#check" className="al-action">Check Your Text for AI ↑</a></div>
 </article>
}
