import {Sounds,Forms,Dictionary,Writing,Poetry,Regions} from './Tools';
import {faq} from './faq';
import Native from './Native';

const sources=[
 [
  "Morgan Nilsson · Somali phonetics",
  "https://morgannilsson.se/CodayntaAfkaSoomaaliga.pdf#page=68"
 ],
 [
  "University of Gothenburg · Beginner’s Somali Grammar",
  "https://morgannilsson.se/BeginnersSomaliGrammar.pdf#page=15"
 ],
 [
  "Iska wax u qabso · Somali language learning manual",
  "https://arcadia.sba.uniroma3.it/bitstream/2307/5860/1/Iska%20wax%20u%20qabso_A%20Somali%20Language%20Learning%20Manual.pdf#page=3"
 ],
 [
  "Oral Tradition · Somali poetry and performance",
  "https://unora.unior.it/retrieve/dfd1bedd-8a98-d55a-e053-3705fe0af723/orwin-2005-oral_tradition.pdf#page=3"
 ],
 [
  "Somali from an Oral to a Written Language",
  "https://arcadia.sba.uniroma3.it/bitstream/2307/2970/1/Somali.%20From%20an%20Oral%20to%20a%20Written%20Language.pdf#page=1"
 ],
 [
  "Barashada afka hooyo · Maahmaahyo",
  "https://arcadia.sba.uniroma3.it/bitstream/2307/4737/1/Barashada%20afka%20hooyo%203-4_Akhrista%20af%20Soomaaliga.pdf#page=45"
 ],
 [
  "Lingalot · Somali sayings",
  "https://www.lingalot.com/somali-quotes/"
 ],
 [
  "Council of Europe · Somali language overview",
  "https://rm.coe.int/tool-15-somali-some-information/1680aeef94#page=1"
 ],
 [
  "World Bank · literacy campaign background",
  "https://documents1.worldbank.org/curated/en/913531468113355402/pdf/multi-page.pdf#page=46"
 ],
 [
  "Somali information retrieval corpus",
  "https://aclanthology.org/2023.emnlp-main.462/"
 ],
 [
  "Sing Again · Somali Lullaby Project",
  "https://www.singagain.org/"
 ],
 [
  "Language standardisation in Kenya",
  "https://www.maurotosco.net/ewExternalFiles/TOSCO_Unity%26Diversity_Somali_Dialects.pdf#page=7"
 ]
];
const sayings=[
 ['Nimaan dhididini ma dhergo.','A harvest story may use this line to connect effort with a meal. Who put in the labour?'],
 ['Nin qoyani biyo iskama dhowro.','Think of someone already drenched. What further risk seems small to them now?'],
 ['Biyo socda biyo fadhiiyey socodsiiyaan.','Moving water sets still water in motion. Find the person whose initiative changes a group.'],
 ['Nin kuu digay kuma dilin.','Separate the person giving a warning from the danger being described.'],
 ['Shimbirba shimbirkiisuu la duulaa.','A flock offers a picture of how people choose company. Does the speaker approve?'],
 ['Aaddane eed ma waayo.','A reminder of human fallibility can soften a criticism. Listen for whose mistake is being discussed.'],
 ['Iskaashato ma kufto.','Cooperation gives people support. Ask which part of a task required a second person.'],
 ['Af daboolan waa dehab.','Silence may be valuable. Was someone protecting a confidence or avoiding a difficult question?'],
 ['Af jooga looma adeego.','If the person concerned is present, give them room to speak for themselves.'],
 ['Intaadan fallin ka fiirso.','Consider the consequences before acting. In an editorial meeting this might be a call to verify a claim.']
];
export default function Guide(){return <article className="al-guide al-block">
<h2>What can a Somali AI detector tell you?</h2>
<p>A Somali AI detector looks for patterns in written Somali that resemble generated text. Here, a general checker can help you pick sentences to examine. To understand who wrote a passage, ask how the writer gathered the information, chose the words and changed the draft. Those decisions leave evidence that a text score cannot supply.</p>
<div className="al-box"><b>Which did the shopper buy?</b><p lang="so">Waxaan suuqa ka soo iibsaday bur.</p><p>The shopper bought flour at the market. Add one u to the last word and you have a hill. A reader can spot the problem by asking what belongs on a shopping list. An authorship score answers a different question.</p>
<div className="so-switch"><a href="#vowels">Compare bur and buur</a><a href="#dictionary">Find a word</a><a href="#somali" lang="so">Ku akhri Af-Soomaali</a></div></div>
<section id="how"><h2>How to check Somali text for AI</h2>
<ol><li><b>Start with permission.</b> Choose a passage you may share. Keep a private original. Leave out personal details, confidential sources and material your school or employer restricts.</li>
<li><b>Read the copied version.</b> Compare one line from the beginning, middle and end. Look at doubled letters, apostrophes and anything copied from a PDF with columns.</li>
<li><b>Give the checker enough context.</b> Use a continuous passage of at least 20 words within the current limit. The minimum lets the form accept a passage. It does not guarantee a useful result.</li>
<li><b>Review your remaining checks.</b> Use the form above when ready. The study cards below work independently. Selecting a card never replaces your draft.</li>
<li><b>Return to each highlight.</b> Write down whether it contains a quotation, a familiar expression, a required introduction or a claim you need to verify. Check the original source before making an edit.</li></ol>
<h3>A practical PDF check</h3>
<p>Suppose the source is a two-column newsletter. The first column ends with a market price and the next begins with a football result. If copying brings the sports score into the price sentence, the extracted paragraph may look grammatical enough to escape a quick read. Check the units beside each number. For a scan, compare the transcription against the page image before deciding what belongs to the writer.</p></section>
<h2>Why one letter matters in Af-Soomaali</h2>
<p>Somali and Af-Soomaali refer to the same language in these headings. The word <span lang="so">af</span> can refer to a mouth or to language. The spelling <span lang="so">Soomaali</span> itself contains two useful examples of vowel length. Read the first two vowels together, then look for the next pair. A global correction that collapses repeated letters would damage both.</p>
<Sounds/>
<h2>How Somali words carry information</h2>
<p>Imagine a teacher writing three labels under a drawing. One introduces a book, another refers back to that book and the third identifies several books. A reader learning Somali can compare the endings. A person reviewing a text should also ask why each label is there. Familiar stems recur naturally in a lesson about a single object.</p>
<Forms/>
<h3>Reading across script directions</h3>
<p>Write an English label beside an Arabic quotation and put a date after it. When the line wraps, check which side of the quotation the punctuation appears on. Select and copy the Arabic words alone, then compare their order with the original. A bracket that appears to have moved may be a display issue. Changing the letters to fix the appearance can leave the underlying quotation wrong.</p>
<p>A word count has similar limits. The checker counts units separated by spaces. The visible parts in the grammar cards are teaching aids. They have no effect on that count. A language model may split a word into smaller units called tokens, and different models can make different splits. Comparing the length of the Somali and Arabic translations tells you little about how much effort the writer invested.</p>
<Dictionary/>
<h2>Read the setting before judging the style</h2>
<p>A school secretary sends the same opening to fifty families and changes the date of each appointment. A reporter might type a very similar line while quoting that message. A child writing about the appointment may copy it into a diary. All three passages have the same words for different reasons. Identify the source of the shared sentence, then ask what each writer contributed around it.</p>
<Writing/>
<h3>Where a change of language belongs</h3>
<p>Somali writing can contain an English menu command, an Arabic greeting or a Swahili name for a local service. A person in Djibouti may be explaining a French form to relatives in Somali. Preserve the exact label readers must find. If the label is unfamiliar, explain it after the quotation. A checker cannot know which words were printed on the form.</p>
<p>When a Somali-speaking family in Minnesota receives a school letter, one person might translate it and another add a reminder about the journey. Keep the formal instructions and the family note distinct. In a UK or Swedish classroom, the teacher might ask for both the home-language interview and an English or Swedish summary. Mark which part answers which assignment. No country label establishes how a writer learned Somali.</p>
<h2>Somali poetry, repetition and authorship</h2>
<p>Somali verse can organise sounds across an entire composition. In an alliterating line, a poet chooses words partly for how they begin. A change that makes the grammar easier for a new reader can break a sound pattern the audience expects. First ask a performer to read the line in its setting. Pay attention to where the voice rests and which words carry the repeated sound.</p>
<Poetry/>
<h3>Why the same letters can mislead</h3>
<p>On the Jiifto card, look at the d in the first two words and the dh in the following noun. Counting every written d gives the wrong impression about which sounds repeat. Try switching off the highlight and explaining that difference to someone else. The exercise illustrates one aspect of sound. To classify a real poem, a specialist would also consider its metre, performance and the tradition in which it was composed.</p>
<p>Keep separate records of the person who composed a verse, the person who performed it, the person who transcribed the performance and anyone who translated it. A single audio recording can involve all four roles. A transcript may contain a refrain twice because the audience joined in, while a printed edition includes it once. A textual difference can tell you something about the performance.</p>
<h3 lang="so">Maahmaahyo</h3>
<p>The first five sayings below come from the Somali reading collection listed under References. The next five appear in Lingalot’s collection. These are prompts for discussion. A fluent reader may recognise a different local wording or another use of the same saying.</p>
{sayings.map(([line,idea])=><details key={line}><summary lang="so">{line}</summary><p>{idea}</p></details>)}
<p>For a writing exercise, give a reader the proverb alone and ask what they think it means. Then add the two sentences that came before it. An expression that first sounded like advice might turn out to be a gentle rebuke. The surrounding conversation is often the part of the passage where a student’s independent interpretation becomes visible.</p>
<h2>How Somali writing reached the page and the screen</h2>
<div className="so-timeline"><p><b>Before a shared official spelling</b>Oral composition and memorised performance circulated alongside writing. Some writers adapted Arabic letters to Somali. Preserve the manuscript image when working from a modern transcription, especially where the editor has supplied vowels.</p>
<p><b>Twentieth-century script projects</b>Osmanya, Borama and Kaddare represent different attempts to write Somali. A catalogue can use the name of a script, a language or a collection. Check which one you are searching for before treating two records as duplicates.</p>
<p><b>1972</b>Somalia adopted a Latin-based official orthography for Somali. This date concerns standardisation. Somali literature, correspondence and other writing have earlier histories.</p>
<p><b>1973 and the following years</b>Literacy campaigns brought the new orthography into classes and community instruction. A school reader produced for repeated practice can contain very regular sentences by design.</p>
<p><b>Today</b>Digital texts move between messaging apps, recordings, scanned books and websites. Save a copy before an editor changes punctuation or a keyboard replaces a word.</p></div>
<Regions/>
<h3>Standard Somali, Maxaa Tiri and Maay</h3>
<p>Standard written Somali is closely associated with northern Somali forms in the wider Maxaa Tiri grouping. Benadiri varieties and other community usage add further variation. Maay has its own linguistic features and writing practices. Terminology and classification differ across sources. Ask a speaker what they call their language and which spelling convention they use before comparing a draft with a school reference.</p>
<p>The general language identifier uses a Somali entry for Latin script and signals such as common words. We found no separate Maay profile or regional performance study for this checker. A paragraph from Baidoa cannot be classified by its place of origin. For work in Maay, arrange review by someone familiar with that text and its community.</p>
<h2>How to interpret an AI result in Somali</h2>
<p>Some detection research asks how predictable the next token looks to a model. Perplexity summarises uncertainty over a passage. Its value changes with the model and the way text is divided. An unfamiliar place name can be difficult for one model to predict and entirely ordinary to a local reader. A familiar exam instruction can be predictable because thousands of learners have seen it.</p>
<p>Another idea, sometimes called burstiness, concerns variation across a passage. The sentences on a receipt can have very similar lengths, while an account of a dispute over that receipt can alternate short quotations with long explanations. Those differences follow the purpose of the document. These research concepts do not specify the private scoring formula used by the checker.</p>
<h3>Balanced and High-Sensitivity</h3>
<p>Start by reading the highlighted passages in context. If the second mode raises additional questions, note exactly which sentences differ. Two results from one service are related observations. Choosing the higher number automatically gives extra weight to one setting without investigating the evidence. Record both results with the original passage if your review process permits it.</p>
<h3>What an accuracy study would need</h3>
<p>A useful Somali evaluation would include writing with documented origins, examples from several genres, human translations and generated passages edited by people. It would report how many human texts were wrongly flagged and how many generated texts were missed. A set of English results cannot fill that gap. The examples on this page were created for teaching and have no benchmark scores.</p>
<p>Tools such as ChatGPT, Gemini and Claude may produce Somali drafts of varying quality. If your institution permits assistance, keep a record of what you requested and what you changed. A false claim about a market price remains false even if the sentence reads beautifully. Confirm the number, currency, unit and date against the record.</p>
<h3>For teachers and writers</h3>
<p>Return to the shopper in the opening example. A learner who can explain the choice of flour, show a receipt and describe the correction has supplied useful evidence of their process. A learner without a receipt might have interviewed a seller or worked from memory. Ask what evidence they do have. A missing digital history is common when several people share a device.</p>
<h3>For editors and translators</h3>
<p>Take a sentence about a possible price increase. A translation that turns a possibility into a promise changes the story even if every number is correct. Compare the strength of the claim, the identity of the speaker and the time reference. Have another reader check the passage without seeing your intended conclusion.</p>
<div className="al-box"><h3>Leave a short review record</h3><ol><li>Quote the line that prompted the question.</li><li>Name the source or draft you checked.</li><li>Describe the writer’s explanation in their own terms.</li><li>Record what is still unknown and who can clarify it.</li></ol></div>
<p>For possible copying, use a <a href="/plagiarism-checker">source comparison</a> and read the matching material. A traditional saying, a published translation of it and a student’s analysis of the translation can require three different attribution decisions. An AI score cannot make those decisions.</p>
<Native/>
<section id="faq"><h2>Somali AI checker questions</h2>{faq.map(([q,a],i)=><details key={q} lang={i>=30?'so':'en'}><summary>{q}</summary><p>{a}</p></details>)}</section>
<section id="research"><h2>References and editorial review</h2><p>AIDetector.cx · 21 December 2026. The examples and translations await fluent Somali and Arabic review. These resources cover spelling, oral literature, language history and technology. They do not validate this checker.</p>
<ul>{sources.map(([label,url])=><li key={url}><a href={url}>{label}</a></li>)}</ul></section>
<h2>Continue exploring East African writing</h2>
<p>Visit the <a href="/african-language-ai-detector">African language directory</a>, compare the <a href="/amharic-ai-detector">Amharic script guide</a> or explore <a href="/swahili-ai-detector">Swahili word formation</a>. Compare how vowel length appears in the <a href="/kinyarwanda-ai-detector">Kinyarwanda AI detector</a>.</p>
<a href="#check" className="al-action">Check a Somali passage ↑</a>
</article>}