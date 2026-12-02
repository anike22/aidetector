import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, CheckCircle2, AlertTriangle, Loader2, ExternalLink } from 'lucide-react';
import MainLayout from '@/components/layouts/MainLayout';
import PageMeta from '@/components/common/PageMeta';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/db/supabase';

type RecordData = { title: string; authors: string[]; year: string; doi?: string; pmid?: string; registry: string; url: string };
type Result = { input: string; status: string; reason: string; record?: RecordData; notes?: string[] };
const faq = [
  ['Can this tool identify invented references?', 'It can flag identifiers not found or metadata that differs from a retrieved registry record. An unverified result alone is not proof that a source is invented.'],
  ['What can I check?', 'Enter a full academic reference, DOI, or PMID. The tool queries Crossref, DataCite and PubMed where applicable. Ordinary webpage URLs and in-text citations without sufficient bibliographic information are not supported.'],
  ['Do Gemini and OpenAI verify the sources?', 'Both APIs are used for extracting bibliographic details when available. Actual matches are based on retrieved registry metadata, not model opinions. If one provider is unavailable, the other can assist.'],
  ['Does a metadata match prove the cited claim?', 'No. A matching publication record establishes bibliographic correspondence only. Read the original publication to confirm that it supports the claim, and check for corrections or retractions.'],
  ['How are credits calculated?', 'The existing citation verification entitlement is five credits per batch of up to five references, subject to plan eligibility. Failed verification requests release the reservation where settlement succeeds.'],
];
const description = 'Verify academic citations, DOIs and PubMed identifiers against real publication metadata. Compare title, author and year with evidence-based reference checks.';
export default function CitationVerifierPage() {
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ results: Result[]; providers: string[]; credits: number | null } | null>(null);
  const running = useRef(false);
  const refs = input.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const invalid = refs.length < 1 || refs.length > 5 || refs.some(r => r.length > 800);
  async function run() {
    if (invalid || running.current) return;
    running.current = true;
    setBusy(true); setError(''); setResult(null);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user || session.user.is_anonymous) { setError('Sign in with a registered account to verify references.'); return; }
      const response = await supabase.functions.invoke('citation-verifier-standalone', { body: { references: refs } });
      if (response.error) {
        let message = 'Verification could not be completed. Check your plan or try again later.';
        try { const payload = await response.error.context?.json(); if (typeof payload?.error === 'string') message = payload.error; } catch { /* retain safe default */ }
        setError(message); return;
      }
      if (!Array.isArray(response.data?.results) || response.data.results.length !== refs.length || !Array.isArray(response.data?.providers)) throw new Error('Unexpected response');
      setResult(response.data);
      window.dispatchEvent(new Event('usage-updated'));
    } catch { setError('Could not confirm verification. Check your account before retrying.'); }
    finally { setBusy(false); running.current = false; }
  }
  return <MainLayout>
    <PageMeta title="Citation Verifier: Check Academic References & DOIs | AIDetector.cx" description={description} canonicalUrl="https://aidetector.cx/citation-verifier" />
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-10 space-y-10">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground"><Link to="/" className="hover:underline">Home</Link> / Citation Verifier</nav>
      <header className="rounded-3xl border border-border bg-card p-6 md:p-10">
        <p className="flex gap-2 items-center text-primary font-semibold text-sm mb-3"><BookOpen className="w-5 h-5" /> Research &amp; source integrity</p>
        <h1 className="text-3xl md:text-5xl font-extrabold text-navy mb-4">Citation Verifier</h1>
        <p className="max-w-3xl text-muted-foreground text-lg">Check academic references against real publication records. Compare titles, authors and publication years, and inspect the evidence before relying on a citation.</p>
        <p className="text-sm text-muted-foreground mt-4">AI-assisted extraction with Gemini and OpenAI when available. Registry evidence from Crossref, DataCite and PubMed.</p>
      </header>
      <section aria-labelledby="verify-heading" className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-border bg-card p-5 md:p-6 space-y-4">
          <h2 id="verify-heading" className="text-xl font-bold text-navy">Enter your references</h2>
          <p className="text-sm text-muted-foreground">One complete reference, DOI or PMID per line. Up to five references per request; maximum 800 characters each.</p>
          <label htmlFor="citation-input" className="font-medium text-sm">References</label>
          <Textarea id="citation-input" value={input} onChange={e => { setInput(e.target.value); setResult(null); setError(''); }} disabled={busy} rows={9} maxLength={4004} placeholder={'10.1038/nature14539\nPMID: 31452104\nAuthor (Year). Full publication title. Journal.'} />
          <p className="text-xs text-muted-foreground">{refs.length} / 5 references · 5 credits per batch (eligible plan required)</p>
          <p className="text-xs text-muted-foreground">By verifying, you submit these references to external AI providers and bibliographic databases. Do not include confidential or personal material unrelated to the references.</p>
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={run} disabled={invalid || busy}>{busy ? <><Loader2 className="mr-2 w-4 h-4 animate-spin" /> Checking references…</> : 'Verify references'}</Button>
            <Link to="/login" className="text-sm text-primary underline">Sign in</Link>
            <Link to="/pricing" className="text-sm text-primary underline">View plans</Link>
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 md:p-6 space-y-4" aria-live="polite" aria-busy={busy}>
          <h2 className="text-xl font-bold text-navy">Verification results</h2>
          {!result ? <div className="rounded-xl bg-muted/40 p-6 text-muted-foreground text-sm">{busy ? 'Looking up publication records.' : 'Results will appear here after you verify a reference. Each finding includes its evidence and limitations.'}</div> : <>
            <p className="text-sm text-muted-foreground">Extraction: {result.providers.join(' + ')}{result.providers.length < 2 ? ' (one provider unavailable)' : ''}{typeof result.credits === 'number' ? ' · Credits reserved: ' + result.credits : ''}</p>
            {result.results.map((item, i) => <article key={i} className="rounded-xl border border-border p-4 space-y-2 break-words">
              <div className="flex items-center gap-2 font-semibold">{item.status === 'Metadata match' ? <CheckCircle2 className="w-5 h-5 text-success" /> : <AlertTriangle className="w-5 h-5 text-warning" />}{item.status}</div>
              <p className="text-sm text-muted-foreground">{item.input}</p><p className="text-sm">{item.reason}</p>
              {item.record && <div className="rounded-lg bg-muted/40 p-3 text-sm space-y-2"><p className="font-medium">{item.record.title}</p><p>{item.record.authors.join(', ') || 'Author not listed'} · {item.record.year || 'Year not listed'}</p><p>Source: {item.record.registry}</p><a href={item.record.url} target="_blank" rel="noopener noreferrer" className="inline-flex gap-1 items-center text-primary underline">Open publication record <ExternalLink className="w-3 h-3" /></a></div>}
              {item.notes?.map(note => <p key={note} className="text-sm text-muted-foreground">{note}</p>)}
            </article>)}
          </>}
        </div>
      </section>
      <section className="rounded-2xl border border-border bg-card p-6 md:p-8 space-y-4">
        <h2 className="text-2xl font-bold text-navy">How citation verification works</h2>
        <div className="grid md:grid-cols-3 gap-4">{[['1. Extract details','The AI providers identify bibliographic details present in your submitted references. They do not supply missing evidence.'],['2. Look up the record','The service checks supported identifiers and searches Crossref for title matches. DataCite and PubMed supply records for their supported identifiers.'],['3. Compare evidence','The system compares title, author and publication year when available. A mismatch or an unverified result is reported separately from a confirmed metadata match.']].map(([title, body]) => <div key={title} className="border border-border rounded-xl p-4"><h3 className="font-semibold mb-2">{title}</h3><p className="text-sm text-muted-foreground">{body}</p></div>)}</div>
        <h2 className="text-xl font-bold text-navy">Understand the results</h2>
        <div className="overflow-x-auto"><table className="w-full min-w-[420px] text-sm text-left"><thead><tr className="border-b border-border"><th scope="col" className="p-3">Result</th><th scope="col" className="p-3">Meaning</th></tr></thead><tbody>{[['Metadata match','Title, author and year match a retrieved publication record.'],['Record found','A record exists, but not all supplied details could be confirmed.'],['Metadata mismatch','A retrieved record differs from the supplied citation details.'],['Unverified','No sufficiently supported match was found. This does not prove the citation is fake.']].map(([label,meaning]) => <tr key={label} className="border-b border-border"><th scope="row" className="p-3 font-medium">{label}</th><td className="p-3">{meaning}</td></tr>)}</tbody></table></div>
        <p className="text-muted-foreground text-sm">Registry coverage is incomplete and records may be delayed, corrected or duplicated. Always read the source, confirm the relevant claim and check for corrections. A metadata match does not establish source quality, plagiarism, authorship or factual accuracy.</p>
        <p className="text-sm">Registry resources: <a href="https://www.crossref.org/documentation/retrieve-metadata/rest-api/" className="text-primary underline" target="_blank" rel="noopener noreferrer">Crossref</a>, <a href="https://datacite.org/" className="text-primary underline" target="_blank" rel="noopener noreferrer">DataCite</a> and <a href="https://pubmed.ncbi.nlm.nih.gov/" className="text-primary underline" target="_blank" rel="noopener noreferrer">PubMed</a>.</p>
      </section>
      <section className="space-y-3"><h2 className="text-2xl font-bold text-navy">Frequently asked questions</h2>{faq.map(([q, answer]) => <details key={q} className="rounded-xl border border-border bg-card p-4"><summary className="font-semibold cursor-pointer">{q}</summary><p className="mt-3 text-sm text-muted-foreground leading-relaxed">{answer}</p></details>)}</section>
    </div>
  </MainLayout>;
}
