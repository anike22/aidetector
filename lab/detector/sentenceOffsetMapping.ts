/**
 * Laboratory-only mapping of the preserved website detector's sentence ranges
 * from trimmed input to the exact original UTF-16 string.
 *
 * The existing engine analyzes text.trim(). Its sentence ranges use that
 * coordinate system. This adapter neither changes sentence scores nor guesses
 * locations for invalid or transformed text. No production imports.
 */
export const OFFSET_MAPPING_VERSION = 'trim-to-original-v1';
type SentenceRange = { text: string; start: number; end: number };
type MappingError = 'invalid_input'|'invalid_range'|'text_mismatch'|'uncovered_content';
export type MappingResult<T extends SentenceRange> =
  | {ok:true;version:string;sourceLength:number;trimmedLength:number;leadingOffset:number;trailingLength:number;sentences:T[]}
  | {ok:false;version:string;code:MappingError;index?:number};

function fail(code:MappingError,index?:number):MappingResult<never>{
  return {ok:false,version:OFFSET_MAPPING_VERSION,code,...(index===undefined?{}:{index})};
}

/** Accept only exact, ordered ranges from a detector that analyzed trim().
 * All gaps must be whitespace. Return no partial mapped results on failure.
 */
export function mapTrimmedSentenceRanges<T extends SentenceRange>(
  original:string, sentences:readonly T[],
):MappingResult<T>{
  if(typeof original!=='string'||!Array.isArray(sentences))return fail('invalid_input');
  const trimmed=original.trim();
  if(!trimmed.length)return fail('invalid_input');
  const leadingOffset=original.length-original.trimStart().length;
  const trailingLength=original.length-leadingOffset-trimmed.length;
  let previous=0;
  const mapped:T[]=[];
  for(let i=0;i<sentences.length;i++){
    const s=sentences[i];
    if(!s||typeof s.text!=='string'||!Number.isSafeInteger(s.start)||!Number.isSafeInteger(s.end)||
       s.start<previous||s.end<=s.start||s.end>trimmed.length)return fail('invalid_range',i);
    if(trimmed.slice(s.start,s.end)!==s.text)return fail('text_mismatch',i);
    if(trimmed.slice(previous,s.start).trim()!=='')return fail('uncovered_content',i);
    const start=s.start+leadingOffset,end=s.end+leadingOffset;
    // Never split a surrogate pair, including at sentence boundaries.
    const splitPair=(p:number)=>p>0&&p<original.length&&
      original.charCodeAt(p-1)>=0xd800&&original.charCodeAt(p-1)<=0xdbff&&
      original.charCodeAt(p)>=0xdc00&&original.charCodeAt(p)<=0xdfff;
    if(splitPair(start)||splitPair(end))return fail('invalid_range',i);
    if(original.slice(start,end)!==s.text)return fail('text_mismatch',i);
    mapped.push({...s,start,end});
    previous=s.end;
  }
  if(trimmed.slice(previous).trim()!=='')return fail('uncovered_content');
  return {ok:true,version:OFFSET_MAPPING_VERSION,sourceLength:original.length,
    trimmedLength:trimmed.length,leadingOffset,trailingLength,sentences:mapped};
}
