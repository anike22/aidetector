// Editorial inventory only. Never pass a selection to the detector.
const entries = [
  ['af','Afrikaans','Afrikaans','Southern','Latin','Compounds can join several ideas in one word. Check names and quotations separately.'],
  ['ak','Akan','Akan','West','Latin','Asante Twi, Akuapem Twi and Fante have distinctive written conventions.'],
  ['am','Amharic','አማርኛ','East','Ethiopic','Letter forms combine consonants and vowels. Check extracted PDF text against the page.'],
  ['ar','Arabic','العربية','North East Central','Arabic','Standard Arabic and regional speech can appear together. Check the reading order of mixed scripts.'],
  ['bm','Bambara','Bamanankan','West','Latin and N’Ko','Malian publications use several writing traditions. Keep the source script with a transcription.'],
  ['ha','Hausa','Harshen Hausa','West Central','Latin and Arabic','Boko and Ajami represent Hausa differently. A script choice does not identify the author.'],
  ['ig','Igbo','Asụsụ Igbo','West','Latin','Dotted vowels distinguish sounds. Preserve the original even when a keyboard omits them.'],
  ['rw','Kinyarwanda','Ikinyarwanda','East','Latin','Prefixes mark grammatical relationships across a sentence. Read the whole clause.'],
  ['ln','Lingala','Lingála','Central','Latin','Spelling conventions vary across formal writing, music and everyday messages.'],
  ['lg','Luganda','Luganda','East','Latin','Doubled vowels and consonants can carry meaning. Avoid automatic correction.'],
  ['pcm','Nigerian Pidgin','Naijá','West','Latin','Writers may choose different spellings for the same expression across platforms.'],
  ['om','Oromo','Afaan Oromoo','East','Latin','The Qubee alphabet uses doubled letters to represent length. Preserve them when copying.'],
  ['st','Sesotho','Sesotho','Southern','Latin','Compare spelling with the relevant Lesotho or South African editorial convention.'],
  ['sn','Shona','chiShona','East Southern','Latin','Regional varieties may differ from the standard used in a textbook.'],
  ['so','Somali','Af-Soomaali','East','Latin','Double vowels mark length. Phone autocorrection can silently shorten them.'],
  ['sw','Swahili','Kiswahili','East Central','Latin','Verbs can express subject, tense and object together. Word counts need context.'],
  ['ti','Tigrinya','ትግርኛ','East','Ethiopic','Sharing a script with Amharic does not make the languages interchangeable.'],
  ['wo','Wolof','Wolof','West','Latin and Arabic','Wolofal is an Arabic-script tradition. French words also occur in everyday writing.'],
  ['xh','Xhosa','isiXhosa','Southern','Latin','The letters c, q and x can represent clicks. Preserve unfamiliar spellings.'],
  ['yo','Yoruba','Èdè Yorùbá','West','Latin','Tone marks and dots below letters do different work. Look for missing marks after export.'],
  ['zu','Zulu','isiZulu','Southern','Latin','Several grammatical elements can form one written word. Avoid English word-length rules.'],
];
export const languages = entries.map(([code,name,native,regions,script,note]) => ({
  code,name,native,regions,script,note,
  status: ['ha','ig','yo','ar'].includes(code) ? 'Language-specific calibration'
    : ['sw','am','af','so'].includes(code) ? 'Identification only' : 'Guide only'
}));
