import './passages.css';
import { useMemo, useState } from 'react';
import { vocabularyChanges } from '@/lib/detection/reviewCues';
import { FileSearch, ListChecks, ChartNoAxesColumn, Download } from 'lucide-react';
import type { BalancedDetectorResult } from '@/lib/detection/balancedDetectorService';

export async function readFile(file: File) {
  if (!/\.pdf$/i.test(file.name))
    return (await import('@/utils/fileExtractor')).extractTextFromFile(file);
  const [pdf, { default: url }] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'),
  ]);
  const port = new Worker(url, { type: 'module' });
  const worker = pdf.PDFWorker.create({ port });
  try {
    const task = pdf.getDocument({ data: await file.arrayBuffer(), worker });
    try {
      const doc = await task.promise;
      const pages: string[] = [];
      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        pages.push(
          (await page.getTextContent()).items.map((item) => ('str' in item ? item.str : '')).join(' '),
        );
      }
      return pages.join('\n');
    } finally {
      await task.destroy();
    }
  } finally {
    worker.destroy();
    port.terminate();
  }
}

export function EmptyReport() {
  return (
    <section className="paperBlank">
      <FileSearch size={36} />
      <h2>Your AI detection report</h2>
      <p>After a check, start with the two scores. Then read the passages behind them.</p>
      <div>
        <ChartNoAxesColumn />{' '}
        <span>
          <b>Compare modes</b>Balanced and High-Sensitivity
        </span>
      </div>
      <div>
        <ListChecks />{' '}
        <span>
          <b>Review sentences</b>Read labels in context
        </span>
      </div>
      <div>
        <Download />{' '}
        <span>
          <b>Keep a copy</b>Download the Balanced report as JSON
        </span>
      </div>
      <a href="#report-guide">See an example report ↓</a>
      <small>Scores are estimates. They cannot prove authorship or academic misconduct.</small>
    </section>
  );
}

export function ReportIntro({
  result,
  name,
  changed,
  download,
}: {
  result: BalancedDetectorResult;
  name: string;
  changed: boolean;
  download: () => void;
}) {
  return (
    <section className="paperIntro">
      <h2>AI detection report</h2>
      <p>
        {name || 'Editor text'} · {result.full.textSufficiency.wordCount} words ·{' '}
        {new Date(result.analyzedAt).toLocaleString()}
      </p>
      {changed && (
        <p role="alert">
          The editor has changed since this check. Results describe the previous submission.
        </p>
      )}
      <p>
        These estimates cannot establish authorship or misconduct. Compare both modes before reviewing
        the sentences.
      </p>
      <button onClick={download}>Download Balanced JSON</button> ·{' '}
      <a href="#paperReader">Review sentences</a>
    </section>
  );
}

type Row = { text: string; verdict: string; aiProbability: number };
export function Reader({ rows, original }: { rows: Row[]; original: string }) {
  const changes = useMemo(() => vocabularyChanges(rows), [rows]);
  const [filter, setFilter] = useState('all');
  const [index, setIndex] = useState(0);
  const [plain, setPlain] = useState(false);
  const items = rows
    .map((row, i) => ({ ...row, n: i + 1 }))
    .filter((r) => filter === 'all' || r.verdict === filter);
  const row = items[index];
  return (
    <section id="paperReader" className="paperIntro">
      <h2>AI sentence analyzer</h2>
      <p>
        Balanced mode · Each label describes a pattern in the writing. Read the surrounding passage
        before drawing conclusions. An isolated AI sentence may go undetected.
      </p>
      <button aria-pressed={plain} onClick={() => setPlain(!plain)}>
        {plain ? 'Show highlights' : 'View submitted text'}
      </button>
      {plain ? (
        <p style={{ whiteSpace: 'pre-wrap' }}>{original}</p>
      ) : (
        <>
          {changes.length > 0 && (
            <details>
              <summary>Review vocabulary changes</summary>
              <p>These sentences introduce unusually many words used nowhere else in the document.
                A change of topic can explain this. These links do not affect the AI score.</p>
              {changes.map(i => (
                <button type="button" key={i} onClick={() => { setFilter('all'); setIndex(i); }}>
                  Sentence {i + 1}
                </button>
              ))}
            </details>
          )}
          <label>
            Filter{' '}
            <select
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value);
                setIndex(0);
              }}
            >
              <option value="all">All sentences</option>
              {Array.from(new Set(rows.map((r) => r.verdict))).map((v) => (
                <option key={v} value={v}>
                  {v.replace(/-/g, ' ')}
                </option>
              ))}
            </select>
          </label>
          <div aria-live="polite">
            {row ? (
              <>
                <p>
                  Sentence {row.n} · {row.verdict.replace(/-/g, ' ')}{row.verdict !== 'inconclusive' && ` · ${row.aiProbability}% AI evidence`}
                </p>
                {row.verdict === 'likely-ai' ? <mark className="paper-ai-passage">{row.text}</mark> : <p>{row.text}</p>}
              </>
            ) : (
              'No sentences available.'
            )}
          </div>
          <button disabled={!index} onClick={() => setIndex(index - 1)}>
            ← Previous
          </button>
          <span>
            {row ? index + 1 : 0} of {items.length}
          </span>
          <button disabled={index + 1 >= items.length} onClick={() => setIndex(index + 1)}>
            Next →
          </button>
        </>
      )}
    </section>
  );
}
