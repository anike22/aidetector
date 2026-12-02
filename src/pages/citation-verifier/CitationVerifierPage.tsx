import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, CheckCircle2, AlertTriangle, Loader2, ExternalLink, Search, FileText, Database, ShieldCheck, ArrowRight } from 'lucide-react';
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
  ['How do I check if a ChatGPT citation is real?', 'Paste the complete reference or DOI. Compare the retrieved publication title, author and year with the citation and open the original record. A missing match calls for further research, not an automatic accusation.'],
  ['Can I use this as a DOI checker?', 'Yes. Enter a DOI or DOI link on its own line. If a corresponding Crossref or DataCite record is retrieved, you can inspect its metadata and follow the record link.'],
  ['Does the reference checker support APA, MLA and Harvard citations?', 'You can paste complete references written in common citation styles, provided each reference is on one line. The tool checks supported bibliographic details; it does not grade citation formatting or generate corrected style citations.'],
  ['Can I verify a whole bibliography?', 'Check up to five references in each request. For longer bibliographies, split the references into batches of five. PDF uploads and automatic extraction from entire documents are not supported here.'],
  ['Is a missing citation always an AI hallucination?', 'No. A source may be unindexed, incorrectly transcribed, published locally or unavailable in the databases checked. Search the publisher or a library catalogue before deciding whether the reference is genuine.'],
  ['Does the citation checker find retracted papers?', 'This page does not perform a dedicated retraction check. Consult the publisher and relevant retraction notices separately, even when a record is found.'],
  ['Is citation verification the same as plagiarism checking?', 'No. Citation verification checks whether reference metadata corresponds to a publication record. Plagiarism checking looks for potentially overlapping text. Neither alone establishes research integrity.'],
];
const description = 'AI citation checker and reference verifier for research papers. Check DOIs, authors, titles and publication years against Crossref, DataCite and PubMed.';
const title = 'Citation Verifier: Check Academic References & DOIs | AIDetector.cx';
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
    <PageMeta title={title} description={description} canonicalUrl="https://aidetector.cx/citation-verifier" schemas={[
      { '@context': 'https://schema.org', '@type': 'WebApplication', name: 'AIDetector.cx Citation Verifier', url: 'https://aidetector.cx/citation-verifier', description, applicationCategory: 'EducationalApplication', operatingSystem: 'Any' },
      { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: 'https://aidetector.cx/' }, { '@type': 'ListItem', position: 2, name: 'Citation Verifier', item: 'https://aidetector.cx/citation-verifier' }] }
    ]} />
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-10 space-y-10">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground"><Link to="/" className="hover:underline">Home</Link> / Citation Verifier</nav>
      <header className="relative overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
        <div className="grid lg:grid-cols-[1.25fr_0.75fr] gap-6">
          <div className="p-6 sm:p-10 lg:p-12">
            <p className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-primary font-semibold text-xs mb-5"><BookOpen className="w-4 h-4" /> Academic research &amp; source integrity</p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-navy leading-tight mb-5">AI Citation Checker &amp; Reference Verifier</h1>
            <p className="max-w-2xl text-muted-foreground text-base md:text-lg leading-relaxed mb-5">Are your citations real? Verify academic references, check DOIs and investigate potentially hallucinated citations from ChatGPT, Gemini, Claude or other AI tools against actual publication records.</p>
            <p className="text-sm text-muted-foreground leading-relaxed mb-7">Compare titles, authors and publication years using AI-assisted extraction and scholarly metadata. Follow the evidence back to the source, rather than trusting an AI-generated answer.</p>
            <a href="#verify-heading" className="inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground rounded-xl px-5 py-3 font-semibold text-sm hover:opacity-90">Check your references <ArrowRight className="w-4 h-4" /></a>
            <p className="mt-3 text-xs text-muted-foreground">Sign-in and an eligible plan required · 5 credits per batch of up to 5 references</p>
          </div>
          <div className="bg-muted/40 p-5 sm:p-8 lg:p-10 flex items-center">
            <figure className="w-full rounded-2xl border border-border bg-background p-5 shadow-sm">
              <figcaption className="text-xs font-bold tracking-widest uppercase text-muted-foreground mb-5">Evidence-based workflow</figcaption>
              <div className="rounded-xl border border-border p-3 flex gap-3 items-center"><FileText className="w-5 h-5 text-primary shrink-0" /><div><p className="font-semibold text-sm">Your reference</p><p className="text-xs text-muted-foreground">Citation, DOI or PMID</p></div></div>
              <div aria-hidden="true" className="h-5 w-px bg-border mx-auto" />
              <div className="rounded-xl border border-border bg-muted/40 p-3 flex gap-3 items-center"><Search className="w-5 h-5 text-primary shrink-0" /><div><p className="font-semibold text-sm">Extract bibliographic details</p><p className="text-xs text-muted-foreground">Gemini + OpenAI when available</p></div></div>
              <div aria-hidden="true" className="h-5 w-px bg-border mx-auto" />
              <div className="rounded-xl border border-border p-3 flex gap-3 items-center"><Database className="w-5 h-5 text-primary shrink-0" /><div><p className="font-semibold text-sm">Retrieve publication metadata</p><p className="text-xs text-muted-foreground">Crossref · DataCite · PubMed</p></div></div>
              <div aria-hidden="true" className="h-5 w-px bg-border mx-auto" />
              <div className="rounded-xl border border-primary/30 bg-primary/5 p-3 flex gap-3 items-center"><ShieldCheck className="w-5 h-5 text-primary shrink-0" /><div><p className="font-semibold text-sm">Compare records and explain findings</p><p className="text-xs text-muted-foreground">Evidence links, differences and limitations</p></div></div>
            </figure>
          </div>
        </div>
      </header>
      <div className="grid sm:grid-cols-3 gap-3">
        {[[Database, 'Scholarly records', 'Real registry lookups, not model-generated sources'], [ShieldCheck, 'Transparent findings', 'Metadata matches and uncertainty shown separately'], [FileText, 'Reference-level checks', 'Up to five academic references per request']].map(([Icon, label, detail]) => {
          const Symbol = Icon as typeof Database;
          return <div key={String(label)} className="flex gap-3 items-start rounded-xl border border-border bg-card p-4"><Symbol className="w-5 h-5 shrink-0 text-primary mt-0.5" /><div><p className="font-semibold text-sm">{String(label)}</p><p className="text-xs text-muted-foreground mt-1">{String(detail)}</p></div></div>;
        })}
      </div>
      <section aria-labelledby="verify-heading" className="grid lg:grid-cols-2 gap-6 items-start">
        <div className="rounded-2xl border border-border bg-card shadow-sm p-5 md:p-7 space-y-4">
          <h2 id="verify-heading" className="text-2xl font-bold text-navy scroll-mt-28">Check academic references</h2>
          <p className="text-sm text-muted-foreground">One complete reference, DOI or PMID per line. Up to five references per request; maximum 800 characters each.</p>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="citation-input" className="font-medium text-sm">References</label>
            <div className="flex gap-3 text-xs">
              <button type="button" disabled={busy} onClick={() => { setInput('10.1038/nature14539'); setResult(null); setError(''); }} className="text-primary font-semibold hover:underline disabled:opacity-50">Load example DOI</button>
              <button type="button" disabled={busy || !input} onClick={() => { setInput(''); setResult(null); setError(''); }} className="text-muted-foreground hover:underline disabled:opacity-50">Clear</button>
            </div>
          </div>
          <Textarea id="citation-input" value={input} onChange={e => { setInput(e.target.value); setResult(null); setError(''); }} disabled={busy} rows={9} maxLength={4004} placeholder={'10.1038/nature14539\nPMID: 26017442\nAuthor (Year). Full publication title. Journal.'} />
          <div className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground"><span>{refs.length} / 5 references</span><span>5 credits per batch · Eligible plan required</span></div>
          {input.trim() && invalid && <p className="text-xs text-destructive">Enter up to five references, each no longer than 800 characters.</p>}
          <p className="text-xs text-muted-foreground">By verifying, you submit these references to external AI providers and bibliographic databases. Do not include confidential or personal material unrelated to the references.</p>
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={run} disabled={invalid || busy} className="h-11 px-6">{busy ? <><Loader2 className="mr-2 w-4 h-4 animate-spin" /> Checking references…</> : 'Verify references'}</Button>
            <Link to="/login" className="text-sm text-primary underline">Sign in</Link>
            <Link to="/pricing" className="text-sm text-primary underline">View plans</Link>
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        </div>
        <div className="rounded-2xl border border-border bg-card shadow-sm p-5 md:p-7 space-y-4" aria-live="polite" aria-busy={busy}>
          <h2 className="text-2xl font-bold text-navy">Verification results</h2>
          {!result ? <div className="rounded-xl border border-dashed border-border bg-muted/30 p-8 min-h-[240px] flex flex-col items-center justify-center text-center gap-3">
              {busy ? <Loader2 className="w-8 h-8 animate-spin text-primary" /> : <Search className="w-8 h-8 text-muted-foreground" />}
              <p className="font-semibold">{busy ? 'Looking up publication records' : 'Your evidence report will appear here'}</p>
              <p className="text-sm text-muted-foreground max-w-sm">{busy ? 'Checking available records and comparing bibliographic details.' : 'Submit a reference to see its status, publication details and source links. No sample results are presented as live findings.'}</p>
            </div> : <>
            <p className="text-sm text-muted-foreground">Extraction: {result.providers.join(' + ')}{result.providers.length < 2 ? ' (one provider unavailable)' : ''}{typeof result.credits === 'number' ? ' · Credits reserved for this check: ' + result.credits : ''}</p>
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
      <section aria-labelledby="example-heading" className="rounded-2xl border border-border bg-card p-6 md:p-8 space-y-5">
        <div><p className="text-xs font-semibold uppercase tracking-wider text-primary mb-2">Worked example</p><h2 id="example-heading" className="text-2xl font-bold text-navy">How to check if a citation is real</h2></div>
        <p className="text-muted-foreground leading-relaxed">A DOI can belong to a real paper even when the title or author in a generated citation is wrong. Consider the review article by Yann LeCun, Yoshua Bengio and Geoffrey Hinton, published in Nature in 2015. The publisher and PubMed list the DOI 10.1038/nature14539.</p>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-border bg-muted/30 p-5"><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">Real publication record</p><p className="font-semibold text-lg">Deep learning</p><p className="text-sm text-muted-foreground mt-2">LeCun, Y., Bengio, Y. &amp; Hinton, G. (2015). Nature, 521, 436–444.</p><p className="text-sm font-mono break-all mt-3">10.1038/nature14539</p><div className="flex flex-wrap gap-3 mt-4"><a href="https://doi.org/10.1038/nature14539" target="_blank" rel="noopener noreferrer" className="text-sm text-primary underline">Publisher record</a><a href="https://pubmed.ncbi.nlm.nih.gov/26017442/" target="_blank" rel="noopener noreferrer" className="text-sm text-primary underline">PubMed record</a></div></div>
          <div className="rounded-xl border border-border p-5"><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">Illustrative incorrect citation</p><p className="font-semibold text-lg">Deep learning for medical diagnosis</p><p className="text-sm text-muted-foreground mt-2">LeCun, Y. (2024).</p><p className="text-sm font-mono break-all mt-3">10.1038/nature14539</p><p className="mt-4 text-sm leading-relaxed">The identifier is real, but the title and year in this invented example differ from the actual record. Check the details before citing it.</p></div>
        </div>
        <p className="text-xs text-muted-foreground">The real record is independently documented at the linked sources. The incorrect citation is an educational example, not an actual tool result or measured accuracy test.</p>
      </section>
      <section className="space-y-6">
        <div className="max-w-3xl"><p className="text-xs font-semibold uppercase tracking-wide text-primary mb-2">Research guide</p><h2 className="text-2xl md:text-3xl font-bold text-navy mb-3">Verify references before submitting or publishing</h2><p className="text-muted-foreground leading-relaxed">A reliable bibliography helps readers find the evidence behind your work. Citation verification checks whether a reference corresponds to a documented source. It is especially useful when an AI writing assistant has suggested research articles or when references have been copied between documents.</p></div>
        <div className="grid md:grid-cols-2 gap-5">
          {[
            ['Check AI-generated and hallucinated citations', 'AI systems can produce plausible-looking references without retrieving the underlying paper. Check every suggested source before including it in a bibliography. If a reference cannot be verified, search by title and author on a publisher website or in a library catalogue. Never replace missing publication details with another AI guess.'],
            ['Use the DOI checker for research papers', 'A digital object identifier identifies a registered object, such as a publication or dataset. Checking DOI metadata helps distinguish a genuine identifier from a mismatched citation. Compare the recorded title, author and publication year rather than relying on a link that opens successfully.'],
            ['Review academic references and citation styles', 'APA, MLA, Harvard, Chicago and Vancouver references organize publication details differently. Paste complete references one per line; the verifier extracts details from the text rather than assuming a specific citation style. Formatting accuracy and in-text citation numbering require a separate review.'],
            ['Check PubMed references and biomedical literature', 'For a medical or life-science paper, a PMID can point to its PubMed record. Compare the authors and title to the bibliography and consult the publication itself for the study design and findings. The existence of a PubMed record does not establish that a claim is medically correct.']
          ].map(([heading, body]) => <article key={heading} className="rounded-2xl border border-border bg-card p-5 md:p-6"><h3 className="font-bold text-lg text-navy mb-3">{heading}</h3><p className="text-sm leading-relaxed text-muted-foreground">{body}</p></article>)}
        </div>
      </section>
      <section aria-labelledby="coverage-heading" className="rounded-2xl border border-border bg-card p-6 md:p-8 space-y-4">
        <h2 id="coverage-heading" className="text-2xl font-bold text-navy">Which academic sources can this reference checker verify?</h2>
        <p className="text-muted-foreground leading-relaxed">The available databases are used according to the reference type. The checker does not claim that every database is queried for every citation.</p>
        <div className="overflow-x-auto"><table className="w-full min-w-[460px] text-sm text-left"><thead className="bg-muted/50"><tr><th scope="col" className="p-3">Registry</th><th scope="col" className="p-3">Supported lookup</th><th scope="col" className="p-3">Useful for</th></tr></thead><tbody>{[['Crossref','DOI and bibliographic search','Scholarly publication metadata'],['DataCite','DOI fallback','Registered research objects, including datasets'],['PubMed','PMID or PubMed link','Biomedical publication records']].map(([name, method, use]) => <tr key={name} className="border-b border-border"><th scope="row" className="p-3 font-medium">{name}</th><td className="p-3">{method}</td><td className="p-3">{use}</td></tr>)}</tbody></table></div>
        <p className="text-sm text-muted-foreground">Books without supported identifiers, websites, court decisions and works outside these registries may require manual checking. The tool does not perform full-text claim verification, retraction screening or arbitrary URL checks.</p>
      </section>
      <section aria-labelledby="manual-heading" className="grid md:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-border bg-card p-6"><h2 id="manual-heading" className="text-xl font-bold text-navy mb-3">How to verify citations manually</h2><ol className="list-decimal pl-5 space-y-3 text-sm text-muted-foreground leading-relaxed"><li>Search the complete title and first author or look up the DOI.</li><li>Compare the author, year and title to the publisher record.</li><li>Read the source and confirm it actually supports your claim.</li><li>Check corrections, retractions and the version of record.</li><li>Format the final reference using your required citation style.</li></ol></div>
        <div className="rounded-2xl border border-border bg-muted/30 p-6"><h2 className="text-xl font-bold text-navy mb-3">For students, researchers and editors</h2><p className="text-sm text-muted-foreground leading-relaxed mb-4">Use this citation verifier during assignment preparation, manuscript submission and editorial review. Preserve the original sources and distinguish unresolved references from confirmed metadata errors. For consequential decisions, give authors an opportunity to provide additional evidence.</p><p className="text-sm text-muted-foreground leading-relaxed">Continue your review with the <Link to="/plagiarism-checker" className="text-primary underline">plagiarism checker</Link>, <Link to="/" className="text-primary underline">AI detector</Link> or <Link to="/research" className="text-primary underline">content integrity research</Link>. These tools address different questions and do not replace human judgment.</p></div>
      </section>
      <section className="space-y-3"><h2 className="text-2xl font-bold text-navy">Citation checker FAQs</h2>{faq.map(([q, answer]) => <details key={q} className="rounded-xl border border-border bg-card p-4"><summary className="font-semibold cursor-pointer">{q}</summary><p className="mt-3 text-sm text-muted-foreground leading-relaxed">{answer}</p></details>)}</section>
      <section className="rounded-2xl border border-primary/20 bg-primary/5 p-6 md:p-8 flex flex-wrap items-center justify-between gap-4"><div className="max-w-2xl"><h2 className="text-xl font-bold text-navy mb-2">Review your bibliography with evidence</h2><p className="text-sm text-muted-foreground">Check one reference at a time or in batches of up to five. Keep the publication records and review unresolved details before submission.</p></div><a href="#verify-heading" className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90">Verify citations <ArrowRight className="w-4 h-4" /></a></section>
    </div>
  </MainLayout>;
}
