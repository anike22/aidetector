import {Lessons,Dictionary,Examples,MapGuide} from './Tools';
import {faq} from './faq';
import Native from './Native';

const sources=[
 [
  "Rhodes University · isiXhosa for Law",
  "https://www.ru.ac.za/media/rhodesuniversity/content/law/documents/2011courseoutlines/IsiXhosa.pdf#page=19"
 ],
 [
  "Zenex Foundation · classroom activities",
  "https://www.zenexfoundation.org.za/wp-content/uploads/2020/10/Zenex-moduleA2a_Classroom-Activities.pdf#page=54"
 ],
 [
  "Oxford · isiXhosa teaching notes",
  "https://oxford.co.za/wp-content/uploads/2024/04/Oxford_Thetha_Gr1_isiXhosa_Teaching_Notes_FINAL.pdf#page=27"
 ],
 [
  "SADiLaR · student vocabulary project",
  "https://sadilar.org/en/isixhosa-click-student-led-project-makes-isixhosa-vocabulary-easily-accessible/"
 ],
 [
  "University of Cape Town · isiXhosa.click",
  "https://cilt.uct.ac.za/dot4d/implementation-student-led-initiatives/isixhosaclick"
 ],
 [
  "isiXhosa National Lexicography Unit",
  "https://xhosa.africanlanguages.com/?l=en"
 ],
 [
  "Dold and Cocks · plant idioms",
  "https://pza.sanbi.org/sites/default/files/info_library/izaci.pdf#page=1"
 ],
 [
  "Cambridge · Grade 12 isiXhosa",
  "https://www.cambridge.org/za/files/3815/8918/7340/Study__Master_Gr12_isiXhosa_Icandelo_lesi_3.pdf#page=9"
 ],
 [
  "SA Sayings · additional proverbs",
  "https://sasayings.co.za/xhosa-proverbs.html"
 ],
 [
  "Statistics South Africa · Census 2022",
  "https://census.statssa.gov.za/assets/documents/2022/P03014_Census_2022_Statistical_Release.pdf#page=35"
 ],
 [
  "Department of Basic Education · home language curriculum",
  "https://www.education.gov.za/Portals/0/Documents/Policies/CAPS/GENERIC%20HOME%20LANGUAGE.pdf#page=59"
 ],
 [
  "Fourie · click consonants",
  "https://www.cambridge.org/core/books/abs/our-long-walk-to-economic-freedom/why-does-isixhosa-have-clicks/509980A5974509CBF12648DD2A5BFE91"
 ]
];
const sayings=[
 ['Umntu ngumntu ngabantu','Consider how other people shape a person. In a graduation speech, ask who helped the speaker get there.'],
 ['Inyathi ibuzwa kwabaphambili','Seek guidance from those with experience. A writer might use this before introducing an elder’s account.'],
 ['Intaka yakha ngoboya benye','A bird gathers material from elsewhere to build. Look for the people whose contributions made the work possible.'],
 ['Amahlathi aphelile','A secret has come out. Look for the moment a character can no longer hide something.'],
 ['Uzicandele umgalagala','Someone has brought a difficulty upon themselves. Find the earlier choice that led to the trouble.'],
 ['Undibeka inkanga emehlweni','A speaker suspects deception. Consider what one character is trying to prevent another from seeing.'],
 ['Sinomnquma','A response to unappetising food. Ask how the speaker avoids a direct complaint.'],
 ['Umthathi uyawuzala umlotha','A benefit can come with an unwelcome consequence. Identify both sides of the bargain.'],
 ['Umthi wozala isilima','A warning of trouble ahead. Read the next action to see whether the character heeds it.'],
 ['Ubuhle bekhiwane zimpethwana','An attractive surface may hide a flaw. Compare the first impression with what is revealed later.']
];
export default function Guide(){return <article className="al-guide al-block">
<h2>What can a Xhosa AI detector tell you?</h2>
<p>A Xhosa AI detector looks for patterns in written isiXhosa that may resemble generated text. Here the analysis comes from a general text checker. Use a highlighted sentence to decide what to read more closely. To understand how someone produced that sentence, you need their sources, decisions and account of the writing process.</p>
<div className="al-box"><strong>Try a reading exercise first</strong><p>Two learners share one book. Which word should change when a third learner joins them? Which word should stay singular? <a href="#agreement">Follow the agreement</a> and then <a href="#xhosa">read the classroom exercise in isiXhosa</a>.</p></div>
<section id="how"><h2>How to check an isiXhosa passage</h2>
<ol><li><b>Choose the passage.</b> Work with a continuous section you have permission to share. Keep an original copy. Remove identifying information from the review copy where appropriate.</li>
<li><b>Check the transcription.</b> Compare the first and last lines against the original. Look for missing spaces, doubled letters lost during scanning, page numbers inside sentences and lines from adjacent columns.</li>
<li><b>Review the allowance.</b> Follow the limits displayed by the form. Run a check only when you are ready. Browsing the examples below does not use a check.</li>
<li><b>Read the surrounding paragraph.</b> Look at the sentences before and after any highlight. Mark quotations, repeated instructions and phrases supplied by the assignment separately in your notes.</li>
<li><b>Record your conclusion.</b> Write down what you can confirm, what needs a source and what remains uncertain. Do not turn a percentage into an allegation.</li></ol>
<p>For a PDF, first try selecting a short line that contains <span lang="xh">iincwadi</span>. Copy it into a private editor. If the two initial vowels become one, or the line breaks in the middle of a word, correct the transcription against the page before analysing it. A scanned image may need text recognition. Keep the scan available for comparison.</p></section>
<h2>Xhosa and isiXhosa</h2>
<p>English-language catalogues often use Xhosa. In isiXhosa the language name begins with <span lang="xh">isi-</span>. Compare <span lang="xh">umXhosa</span> for a person and <span lang="xh">amaXhosa</span> for people. Naming a language in a catalogue is different from identifying a writer. A person may work in several languages or write in an additional language learned at school.</p>
<p>IsiXhosa belongs to the Nguni group within the Bantu language family. Its history includes contact with speakers of southern African languages with clicks, a long oral tradition, print publishing and contemporary digital writing. A classroom reader, a recorded performance and a message written on a phone each preserve different things. Consider the way the text reached you before drawing conclusions about its style.</p>
<Lessons/>
<h2>Why length and repetition can mislead</h2>
<p>A teacher asks a class to describe a sequence of pictures. Several answers begin with the same noun and use the same subject marker. That repetition may be the point of the lesson. A different assignment asks for a dramatic monologue. The speaker repeats a question three times, changing only the last word. Here the repetition lets the audience hear a change in emphasis. An identical count of repeated words would conceal these different purposes.</p>
<p>The checker counts words separated by whitespace. A language model may divide a written word into smaller units called tokens. A teacher may divide it differently again to discuss grammatical parts. These three ways of counting answer different questions. Keep the original word intact in your submission, even when you use the diagram to explain its parts.</p>
<h3>Predictability, perplexity and variation</h3>
<p>One way researchers study predictability is to ask how much probability a model assigns to each next token. Perplexity summarises that uncertainty across a passage. Its value depends on the model, its vocabulary and the way it divides text. A familiar classroom instruction can be easy to predict. A local name can be surprising to a model even when everyone in the room knows it.</p>
<p>Burstiness is sometimes used to describe variation across a text, for example in the lengths of neighbouring sentences. Compare a list of prices with a conversation about a delayed delivery. The first has regular rows because customers need to scan it. The second may alternate fragments and long explanations. Both could have been written by the same shopkeeper. These concepts describe general research approaches. They do not disclose the scoring formula of this checker.</p>
<Dictionary/>
<h2>Using a dictionary without losing the sentence</h2>
<p>Search first for <span lang="xh">incwadi</span> and then read its example. A learner might reasonably translate the noun as a book in a classroom. In an archive, a salutation and signature could suggest a letter instead. Record the passage that helped you choose. When a classmate suggests another translation, compare evidence from the same paragraph.</p>
<p>For a word you cannot find, try a shorter part or an English meaning. The list is a small study collection. An inflected verb may need a fuller dictionary and a reader familiar with the construction. Negative forms, relative clauses and suffixes that change who benefits from an action can all affect interpretation. For example, compare <span lang="xh">Ndiyafunda</span> with <span lang="xh">Andifundi</span>. A reader who checks only the shared letters could miss the reversal in meaning.</p>
<Examples/>
<h2>When the language changes mid-sentence</h2>
<p>A reporter interviews a parent in isiXhosa. The parent reads the exact English wording of a school notice and then explains it in isiXhosa. In the transcript, mark the boundary of the quotation and identify who wrote the notice. A sudden shift of register makes sense once you can see where the parent began reading.</p>
<p>Now imagine a different speaker recalling an Afrikaans greeting. Translating every word may remove the reason the moment mattered. Keep the phrase if it carries a relationship, a memory or a joke, and give readers a short gloss. In digital writing, an English menu label may also be the only way a reader can find the right button. Ask what the borrowed expression does before changing it.</p>
<MapGuide/>
<h3>Regional writing and the limits of a label</h3>
<p>Eastern Cape and Western Cape describe places. Labels such as Thembu, Mpondo and Mpondomise can carry histories of community and identity that a provincial map cannot settle. In an interview, ask what name the speaker uses for their variety and how they would like it presented. In a school task, compare the language expected in the rubric with the form used in a quotation. Preserve the distinction between the two.</p>
<h2 lang="xh">Amaqhalo nezaci</h2>
<p>These ten reading prompts draw on SA Sayings and the plant expressions documented by Tony Dold and Michelle Cocks. The interpretations are starting points for discussion. Usage and spelling may vary. Ask a fluent reader how the expression works in your particular passage.</p>
{sayings.map(([s,t])=><details key={s}><summary lang="xh">{s}</summary><p>{t}</p></details>)}
<h3>What a transcript leaves out</h3>
<p>In a performance of <span lang="xh">izibongo</span>, a repeated name can hold the audience’s attention while the performer moves between images. A typed transcript might preserve every word and lose the pause that made a line powerful. If permission allows, keep timestamps and notes about audience responses alongside the text. Explain whether the line breaks come from the performer, the transcriber or a later editor.</p>
<p>For literature, compare the edition in front of you with the edition cited in the assignment. Line breaks, spelling and punctuation can change between printings. A familiar proverb may also occur in unrelated works. Trace a distinctive interpretation or an extended quotation to its source before treating shared wording as evidence of copying.</p>
<h2>Reviewing human and generated drafts</h2>
<p>Ask two writers how they verified a claim about a library closing time. One may show a photograph of a sign. Another may have a fluent paragraph from ChatGPT, Gemini or Claude but no source for the time. Conversely, someone using an approved tool could have checked the notice carefully, while someone writing unaided might have guessed. The accuracy of the time and the authorship of the paragraph are separate questions.</p>
<p>If you use a generated translation, compare each proper name, number and negative statement with the original. Ask a fluent reviewer to translate the important sentence back without seeing your intended meaning. Discuss any difference. A polished translation might still change who promised to deliver the order or whether delivery has already happened.</p>
<h3>A practical review for students and teachers</h3>
<p>Imagine an assignment about water access. The introduction uses the same definition as several classmates. Before asking who wrote it, check the handout. If the teacher supplied the wording, move to a paragraph in which the learner interpreted a source. Ask the learner which observation changed their view. Give them time to answer in a language they can use comfortably.</p>
<p>Students can keep a simple revision record. Beside each major change, note the question that prompted it and where the new information came from. A handwritten page can be just as useful as a digital edit history. A learner who works on a shared phone may have neither. Offer another way to explain the work.</p>
<h3>For journalists and publishers</h3>
<p>Keep interview audio and identifying details within your approved editorial system. For a translated quotation, have another reader compare the published line with the original recording. Check especially whether a statement of possibility became a promise. A reporter’s byline, an editor’s changes and a translator’s work can all contribute to the same paragraph.</p>
<section id="accuracy"><h2>How accurate is AI detection for isiXhosa?</h2>
<p>No independently verified isiXhosa accuracy figure is available here. A useful evaluation would need documented human writing and generated samples across genres, varied lengths, edited passages and translations. It would report both human passages incorrectly flagged and generated passages missed. Results from English or isiZulu cannot supply those numbers.</p>
<p>If Balanced and High-Sensitivity disagree, write down the exact sentences that differ. Check whether each is a quotation, a routine formula, an example of grammatical agreement or an original claim. Record what evidence you found. A difference between modes is a reason to examine the passage, never a reason to choose the higher number automatically.</p>
<div className="al-box"><b>Three questions for a review meeting</b><ol><li>What do we know about the source of this line?</li><li>What explanation has the writer offered?</li><li>What further evidence would change our conclusion?</li></ol></div>
<p>For overlapping passages, the <a href="/plagiarism-checker">plagiarism checker</a> addresses a different task. Compare matching words with the cited material and read the quotation in context. A human can copy without credit, and generated prose can contain a claim for which no source exists.</p></section>
<Native/>
<section id="faq"><h2>Xhosa AI checker questions</h2>{faq.map(([q,a],i)=><details key={q} lang={i>=30?'xh':'en'}><summary>{q}</summary><p>{a}</p></details>)}</section>
<section id="research"><h2>References and editorial status</h2><p>AIDetector.cx · 21 December 2026. The isiXhosa examples, translations and isiZulu comparisons await fluent editorial review. These sources inform the language exercises and classroom context. They do not endorse this checker.</p>
<ul>{sources.map(([title,url])=><li key={url}><a href={url}>{title}</a></li>)}</ul></section>
<h2>Explore related language guides</h2>
<p>Return to the <a href="/african-language-ai-detector">African language directory</a>, compare <a href="/zulu-ai-detector">isiZulu word forms</a> or study <a href="/afrikaans-ai-detector">Afrikaans compounds</a>. The <a href="/swahili-ai-detector">Swahili guide</a> offers another way to explore noun classes.</p>
<a href="#check" className="al-action">Review your isiXhosa passage ↑</a>
</article>}