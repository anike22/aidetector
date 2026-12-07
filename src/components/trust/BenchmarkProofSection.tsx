import { useState } from 'react';
import { Link } from 'react-router-dom';
import { benchmarkDemoSamples } from '@/lib/benchmarkDemoSamples';
import { methodologyPath } from '@/lib/trustEvidence';

export default function BenchmarkProofSection() {
  const [sample, setSample] = useState('human');
  const selectedSample = benchmarkDemoSamples.find(item => item.id === sample);

  return (
    <section id="benchmark-methodology" aria-labelledby="benchmark-heading" className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-10 md:px-6">
      <h2 id="benchmark-heading" className="text-2xl font-bold">AI detection benchmark methodology</h2>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">Compare detectors using the same labeled texts, documented thresholds and test dates. The public comparison is awaiting a reproducible evaluation dataset.</p>
      <div className="mt-5 rounded-xl border border-border bg-card p-5">
        <h3 className="font-semibold">Try a labeled sample</h3>
        <p className="mt-1 text-sm text-muted-foreground">Two English demonstration samples for exploring the results interface. Performance estimates require a larger evaluation corpus.</p>
        <label className="mt-4 block text-sm font-medium">
          Sample
          <select className="ml-2 min-h-10 max-w-full rounded-md border border-border bg-background px-2" value={sample} onChange={event => setSample(event.target.value)}>
            {benchmarkDemoSamples.map(item => <option value={item.id} key={item.id}>{item.label}</option>)}
          </select>
        </label>
        {selectedSample?.sourceUrl
          ? <a className="mt-2 inline-block text-sm underline" href={selectedSample.sourceUrl}>{selectedSample.source}</a>
          : <p className="mt-2 text-sm text-muted-foreground">{selectedSample?.source}</p>}
        <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
          <Link className="inline-flex min-h-10 items-center rounded-lg bg-primary px-4 font-semibold text-primary-foreground" to={`/?benchmarkSample=${sample}#detector-input`}>Load sample in detector</Link>
          <a className="underline underline-offset-4" href="/research/detector-demo-samples.csv" download>Download sample CSV</a>
          <Link className="underline underline-offset-4" to={methodologyPath}>Read dual-engine methodology</Link>
        </div>
      </div>
    </section>
  );
}
