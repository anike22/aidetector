import { Link } from 'react-router-dom';
import { ArrowRight, BarChart3, BookOpen, Globe2, ShieldCheck, ScanLine } from 'lucide-react';

const researchTopics = [
  { icon: ScanLine, label: 'Detection methodology', title: 'How detection works', description: 'Understand linguistic patterns, statistical signals and calibration, and why no single signal establishes authorship.', path: '/research/dual-engine-detection-methodology' },
  { icon: BarChart3, label: 'Benchmark literacy', title: 'Evaluate detector accuracy', description: 'Explore reported tests, dataset composition and error metrics. Compare results only when the evaluation conditions are comparable.', path: '/research/ai-detection-accuracy-tests' },
  { icon: Globe2, label: 'Multilingual research', title: 'Language and reliability', description: 'Investigate how language coverage, genre and calibration affect the reliability of automated writing assessments.', path: '/research/language-benchmark-overview' },
  { icon: ShieldCheck, label: 'Responsible review', title: 'False positives and fairness', description: 'Learn how to interpret flags carefully, preserve authorship evidence and avoid relying on a detector as the sole basis for decisions.', path: '/research/avoid-false-positives-institutional-ai-detectors' },
];

export function ResearchHubIntro() {
  return (
    <>
      <section className="relative overflow-hidden rounded-3xl border border-border bg-card mb-12">
        <div className="grid lg:grid-cols-[1.25fr_1fr] items-center">
          <div className="p-6 sm:p-10 lg:p-12">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary mb-5"><BookOpen className="w-4 h-4" /> AIDetector.cx Research</div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-navy leading-tight mb-5">AI Detection Research &amp; Content Integrity</h1>
            <p className="text-base md:text-lg text-muted-foreground leading-relaxed mb-4">Explore how AI detection works, how to evaluate its accuracy, and what the results mean for education, publishing and digital content. Our research library brings together technical explanations, benchmark reports and practical evidence-based guidance.</p>
            <p className="text-sm md:text-base text-muted-foreground leading-relaxed mb-7">Start with the methodology, compare published evaluation results in context, and learn how to investigate uncertain or conflicting detection signals without treating a score as proof of authorship.</p>
            <div className="flex flex-wrap gap-3">
              <a href="#research-library" className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90">Explore research <ArrowRight className="w-4 h-4" /></a>
              <Link to="/research/dual-engine-detection-methodology" className="inline-flex items-center justify-center rounded-lg border border-border px-5 py-3 text-sm font-semibold text-foreground hover:bg-muted">Read our methodology</Link>
            </div>
          </div>
          <div className="p-5 sm:p-8 lg:p-10 bg-muted/40 self-stretch flex items-center">
            <img src="/images/research-hub-framework.svg" alt="Research framework showing how writing signals, labeled evaluation samples and contextual evidence inform responsible human review." width="640" height="520" className="w-full h-auto rounded-2xl" fetchPriority="high" />
          </div>
        </div>
      </section>
      <section aria-labelledby="research-topics" className="mb-12">
        <div className="max-w-3xl mb-6">
          <p className="text-xs font-semibold tracking-wider uppercase text-primary mb-2">Start here</p>
          <h2 id="research-topics" className="text-2xl md:text-3xl font-bold text-navy mb-3">Explore our research topics</h2>
          <p className="text-muted-foreground leading-relaxed">Choose the question you want to answer. Each topic connects to a detailed research resource rather than a generic product claim.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {researchTopics.map(({ icon: Icon, label, title, description, path }) => (
            <Link key={path} to={path} className="group rounded-2xl border border-border bg-card p-5 flex flex-col gap-3 hover:border-primary/60 transition-colors">
              <span className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary"><Icon className="w-5 h-5" /></span>
              <span className="text-xs font-semibold text-muted-foreground">{label}</span>
              <h3 className="font-bold text-lg text-navy leading-snug">{title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed flex-1">{description}</p>
              <span className="flex items-center gap-2 text-sm font-semibold text-primary">Read research <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></span>
            </Link>
          ))}
        </div>
      </section>
      <section aria-labelledby="research-library" className="border-t border-border pt-9 mb-6 scroll-mt-24">
        <p className="text-xs font-semibold tracking-wider uppercase text-primary mb-2">Research library</p>
        <h2 id="research-library" className="text-2xl md:text-3xl font-bold text-navy mb-3">Browse articles, studies and reports</h2>
        <p className="text-muted-foreground max-w-3xl leading-relaxed">Search the collection by topic, including text detection, AI model behavior, multilingual evaluation and video forensics. Read the original report for its scope, date and limitations.</p>
      </section>
    </>
  );
}

export function ResearchHubResources() {
  return (
    <>
      <section aria-labelledby="evaluate-research" className="mt-14 rounded-2xl border border-border bg-card p-6 md:p-9">
        <div className="max-w-3xl mb-6">
          <h2 id="evaluate-research" className="text-2xl md:text-3xl font-bold text-navy mb-3">How to evaluate AI detection research</h2>
          <p className="text-muted-foreground leading-relaxed">A benchmark is useful only within its documented evaluation conditions. A score can reflect a model, a threshold or a particular set of writing samples. These distinctions matter when comparing different detectors, languages or generations of AI models.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse min-w-[520px]">
            <thead className="bg-muted/60"><tr><th scope="col" className="p-3 font-semibold">Evaluation question</th><th scope="col" className="p-3 font-semibold">What to look for</th></tr></thead>
            <tbody>
              {[
                ['What was tested?', 'Known human and AI samples, document length, writing genre and language coverage.'],
                ['How were decisions made?', 'The detector version, decision thresholds and handling of uncertain results.'],
                ['Which errors were measured?', 'False-positive and false-negative rates, precision, recall and sample counts.'],
                ['Can the conclusion be generalized?', 'Limitations, publication date and relevance to the writing you are reviewing.'],
              ].map(([question, answer]) => <tr key={question} className="border-b border-border"><th scope="row" className="p-3 font-medium align-top">{question}</th><td className="p-3 text-muted-foreground">{answer}</td></tr>)}
            </tbody>
          </table>
        </div>
        <p className="mt-5 text-sm text-muted-foreground leading-relaxed">Reports in this library are published by AIDetector.cx or attributed to their respective sources. A product-authored report is not independent third-party certification. We recommend consulting the underlying methodology, seeking corroborating evidence and avoiding automatic decisions about individual authors.</p>
        <Link to="/guides/understanding-ai-detection-scores" className="mt-5 inline-flex gap-2 items-center text-sm font-semibold text-primary hover:underline">Understand detection scores <ArrowRight className="w-4 h-4" /></Link>
      </section>
      <section aria-labelledby="research-audiences" className="mt-12">
        <h2 id="research-audiences" className="text-2xl font-bold text-navy mb-5">Put research into practice</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { title: 'Educators and students', text: 'Use detection results as one piece of evidence. Review drafts, source records and writing policies before drawing conclusions about authorship.', path: '/research/avoid-false-positives-institutional-ai-detectors', action: 'Read fairness guidance' },
            { title: 'Publishers and editors', text: 'Evaluate originality, factual accuracy, editorial quality and source attribution together. A detector score does not establish whether a piece is useful or truthful.', path: '/guides', action: 'Browse practical guides' },
            { title: 'Researchers and technology teams', text: 'Compare documented test conditions and assess performance on representative data. Preserve separate results for language, genre and model groups.', path: '/research/dual-engine-detection-methodology', action: 'Explore the methodology' },
          ].map(item => <div key={item.title} className="rounded-xl border border-border bg-card p-5 flex flex-col"><h3 className="font-bold text-navy mb-2">{item.title}</h3><p className="text-sm text-muted-foreground leading-relaxed mb-4 flex-1">{item.text}</p><Link to={item.path} className="text-sm font-semibold text-primary hover:underline">{item.action}</Link></div>)}
        </div>
      </section>
      <section aria-labelledby="research-partners" className="mt-12 rounded-2xl border border-border bg-muted/40 p-6 md:p-9">
        <div className="grid md:grid-cols-[1fr_auto] items-center gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-2">Partner program</p>
            <h2 id="research-partners" className="text-2xl font-bold text-navy mb-3">Share useful resources with your audience</h2>
            <p className="text-muted-foreground leading-relaxed mb-3">Publishers, educators, agencies and content creators can explore the AIDetector.cx affiliate program and earn 30% recurring commission on qualifying subscription payments under the program terms.</p>
            <p className="text-sm text-muted-foreground">Affiliate participation is separate from research conclusions. Partners should clearly disclose referral relationships, avoid unsupported accuracy claims and review the applicable program rules.</p>
          </div>
          <div className="flex flex-col gap-3">
            <Link to="/affiliate-hub" className="rounded-lg bg-primary text-primary-foreground px-5 py-3 text-center text-sm font-semibold hover:opacity-90">Explore affiliate program</Link>
            <Link to="/affiliate-agreement" className="text-center text-sm text-primary underline">Read program agreement</Link>
          </div>
        </div>
      </section>
    </>
  );
}
