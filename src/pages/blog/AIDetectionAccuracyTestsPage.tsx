import { Link } from 'react-router-dom';
import MainLayout from '@/components/layouts/MainLayout';
import PageMeta from '@/components/common/PageMeta';
import BenchmarkProofSection from '@/components/trust/BenchmarkProofSection';
import { benchmarkPath, methodologyPath, organizationId } from '@/lib/trustEvidence';

const title = 'AI Detection Accuracy Tests: Benchmark Methodology';
const description = 'See how to measure AI detection accuracy and false-positive rates, compare Balanced and High-Sensitivity modes, and try labeled detector samples.';
const canonical = `https://aidetector.cx${benchmarkPath}`;
const schema = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: title,
  description,
  mainEntityOfPage: canonical,
  author: { '@id': organizationId },
  publisher: { '@id': organizationId },
};

export default function AIDetectionAccuracyTestsPage() {
  return (
    <MainLayout>
      <PageMeta title={title} description={description} canonicalUrl={canonical} schemas={[schema]} />
      <article className="mx-auto max-w-5xl py-10 md:py-16">
        <header className="px-4 md:px-6">
          <nav aria-label="Breadcrumb" className="mb-5 text-sm text-muted-foreground">
            <Link to="/research" className="underline underline-offset-4">Research</Link>
          </nav>
          <h1 className="text-3xl font-extrabold tracking-tight md:text-5xl">AI Detection Accuracy Tests</h1>
          <p className="mt-4 max-w-3xl text-muted-foreground">{description}</p>
        </header>

        <div id="results"><BenchmarkProofSection /></div>

        <div className="prose mx-auto max-w-3xl px-4 dark:prose-invert md:px-6">
          <h2 id="methodology">Evaluation design</h2>
          <p>Use a held-out corpus that records each sample’s origin, date, language, genre and permissions. Keep human writing, raw model output and edited or mixed-origin writing in separate groups. Publish the model versions, prompts where permitted, detector settings, decision thresholds and dates, and disclose exclusions before calculating rates.</p>
          <p>Compare systems on the same items and label definitions. Report counts and uncertainty by subgroup, including verified pre-2022 essays and writing by non-native English speakers. A language supported by the interface needs its own evaluation before making a performance claim.</p>
          <h2 id="metrics" className="text-3xl font-bold mt-16 mb-6">Evaluation metrics</h2>
          <p>A reproducible report should define the following metrics.</p>
          <ul>
            <li><strong>Accuracy:</strong> The proportion of correct predictions out of all predictions. This metric can be misleading if the dataset is imbalanced.</li>
            <li><strong>Precision:</strong> Of all documents flagged as AI, what proportion actually were AI? Higher precision means a smaller proportion of false flags on that dataset.</li>
            <li><strong>Recall:</strong> Of all AI documents, what proportion did the detector catch? High recall means fewer missed AI texts.</li>
            <li><strong>F1 Score:</strong> The harmonic mean of precision and recall. Useful for comparing detectors when the dataset is balanced.</li>
            <li><strong>False Positive Rate (FPR):</strong> The proportion of human documents incorrectly flagged as AI. Critical for fairness.</li>
            <li><strong>False Negative Rate (FNR):</strong> The proportion of AI documents incorrectly labeled as human.</li>
          </ul>
          <p>Record each detector’s decision threshold and include confidence intervals alongside sample counts. Separate mixed and inconclusive outputs from the binary comparison or document how they are counted.</p>

          <h2 id="errors">Why detectors disagree</h2>
          <p>Systems use different scoring signals and thresholds. Changing a threshold changes how many AI samples are flagged and how many human samples are misclassified. Short, heavily edited or highly structured texts can yield uncertain results.</p>

          <h2 id="recommendations">Using results in practice</h2>
          <p>Educators can review drafts and revision history alongside detection results. Editors can use results to guide a documented follow-up. Researchers can preserve raw outputs and compare error rates across groups. A detector score alone cannot establish authorship.</p>
          <p>See the <Link to="/research/education-ai-detection-study">education study protocol</Link>, the <Link to={methodologyPath}>dual-engine methodology</Link>, and the <Link to="/research/language-benchmark-overview">language benchmark overview</Link>.</p>
        </div>
      </article>
    </MainLayout>
  );
}
