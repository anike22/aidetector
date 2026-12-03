import { Link } from 'react-router-dom';
import { ArrowRight, Building2, CheckCircle2, FileSearch, GraduationCap, Newspaper, ShieldCheck, Users, Workflow } from 'lucide-react';
import MainLayout from '@/components/layouts/MainLayout';
import PageMeta from '@/components/common/PageMeta';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import { Button } from '@/components/ui/button';

const canonical = 'https://aidetector.cx/organizations';
const title = 'AI Detector for Organizations, Teams & Businesses | AIDetector.cx';
const description = 'Build a responsible AI content review workflow for agencies, publishers, businesses and schools. Explore AI detection, originality checks and team workspaces.';
const audiences = [
  { icon: Users, title: 'Agencies & content teams', text: 'Review client deliverables against an agreed AI-use policy before publication. Separate accounts, drafts and review notes by project where appropriate. Use detection signals to prioritize editorial review rather than reject every AI-assisted draft.', example: 'An SEO agency checks a freelancer’s draft, verifies factual claims and asks for source notes before requesting revisions.' },
  { icon: Newspaper, title: 'Publishers & editorial desks', text: 'Check articles for originality, unsupported claims and writing patterns that deserve a closer look. Record the editorial decision, not just a detector percentage. Keep corrections and source evidence available to the responsible editor.', example: 'A newsroom verifies a suspicious quotation with the original interview and checks attribution before publishing.' },
  { icon: Building2, title: 'Businesses & communications teams', text: 'Establish a consistent review process for public-facing copy, internal guidance and marketing materials. Decide which documents can be submitted to external tools and who is responsible for approving sensitive content.', example: 'A communications lead verifies a product announcement against approved product specifications and checks for copied passages.' },
  { icon: GraduationCap, title: 'Schools & universities', text: 'Use AI detection as a starting point for a conversation about permitted assistance, not as evidence of misconduct on its own. Compare drafts, assignment instructions, citations and the student’s explanation before making any consequential decision.', example: 'An instructor requests version history and discusses a flagged paragraph with its author using the same process for every student.' },
];
const tools = [
  { title: 'AI text detection', href: '/detector', when: 'Writing patterns raise questions about AI assistance.', evidence: 'Probabilistic text signals; review in context.' },
  { title: 'Plagiarism checker', href: '/plagiarism-checker', when: 'A passage may overlap existing published material.', evidence: 'Similarity and potential sources; evaluate attribution.' },
  { title: 'Citation verifier', href: '/citation-verifier', when: 'A reference, quotation or bibliographic entry needs checking.', evidence: 'Reference evidence; confirm the original source independently.' },
  { title: 'SEO Assistant', href: '/seo-assistant', when: 'An editorial team needs clearer, more useful web content.', evidence: 'Content and optimization recommendations, not proof of authorship.' },
  { title: 'Shared reports', href: '/reports/shared', when: 'Several reviewers need to discuss the same findings.', evidence: 'Review workflow; restrict sharing to authorized recipients.' },
  { title: 'Developer API', href: '/api/docs', when: 'A team is evaluating integration with its own software.', evidence: 'Review available endpoints, authentication, limits and terms before integration.' },
];
const steps = [
  { title: 'Define the policy', text: 'Specify permitted AI assistance, disclosure rules, approved data and who makes decisions.' },
  { title: 'Collect evidence', text: 'Retain the submitted version and relevant sources. Remove sensitive information before scanning.' },
  { title: 'Run the right checks', text: 'Choose text detection, originality or citation review according to the actual concern.' },
  { title: 'Review in context', text: 'Compare results with drafts, source material and the author’s explanation; ask for clarification.' },
  { title: 'Document the decision', text: 'Record the reviewer, reasoning and outcome. Give the author a fair route to correct or challenge findings.' },
];
const faqs = [
  ['Can an AI detector prove that a person used ChatGPT?', 'No. Text-based detection estimates patterns associated with generated writing. A result cannot establish the author, exact model, intention or whether a policy was violated. Corroborating evidence and human judgment are necessary.'],
  ['What is the difference between an AI detector and a plagiarism checker?', 'AI detection examines writing patterns; plagiarism checking looks for overlap with other material. A human-written passage can be copied, and an AI-assisted draft can contain original text. Use the relevant check and examine the supporting evidence.'],
  ['Can teams use AIDetector.cx without creating an organization?', 'Yes, visitors can explore the public tools and their applicable usage limits. Organization management is a separate signed-in workspace. Consult the pricing page for current plan details and check availability before relying on a particular team feature.'],
  ['Should a school act on a high detection score alone?', 'No. Institutions should use transparent policies, consistent review procedures, drafts and conversations with students. A high score alone is insufficient for an accusation or disciplinary decision.'],
  ['What should an agency test before adopting an AI detector?', 'Use representative client-approved samples of known human, AI-assisted and generated text. Review false positives, missed detections, reviewer workload and how results can be documented. Repeat the pilot when the tool or content mix changes.'],
  ['Can we upload confidential documents?', 'Only submit material your organization has permission to process. Review the privacy policy and your own data-handling requirements, remove unnecessary identifiers and obtain appropriate approvals. Do not assume that a public tool meets a particular contractual or regulatory requirement.'],
  ['How do I manage an existing organization?', 'Open the organization workspace and sign in if prompted. Existing organization management and workspace routes are separate from this public guide.'],
];
const schemas = [
  { '@context': 'https://schema.org', '@type': 'WebPage', name: title, description, url: canonical, isPartOf: { '@type': 'WebSite', name: 'AIDetector.cx', url: 'https://aidetector.cx/' } },
  { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: 'https://aidetector.cx/' }, { '@type': 'ListItem', position: 2, name: 'Organizations', item: canonical }] },
];
const sectionClass = 'mx-auto max-w-6xl px-4 py-12 md:px-6 md:py-16';
const headingClass = 'text-2xl font-bold tracking-tight md:text-3xl';
const bodyClass = 'leading-relaxed text-muted-foreground';

export default function OrganizationsLandingPage() {
  return (
    <MainLayout>
      <PageMeta title={title} description={description} canonicalUrl={canonical} schemas={schemas} />
      <section className="border-b border-border bg-gradient-to-b from-primary/10 via-background to-background">
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-8 md:px-6 md:pb-20">
          <Breadcrumbs items={[{ label: 'Organizations' }]} />
          <div className="mt-10 grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-primary">Content integrity for organizations</p>
              <h1 className="text-4xl font-bold tracking-tight text-balance md:text-5xl">AI Detector for Organizations, Teams &amp; Businesses</h1>
              <p className="mt-5 text-lg leading-relaxed text-muted-foreground">Make content review consistent across your organization. Explore AI text detection, originality checks, citation verification and collaborative review workflows for agencies, publishers, businesses and education.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button asChild size="lg"><Link to="/organizations/manage">Open organization workspace <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" /></Link></Button>
                <Button asChild variant="outline" size="lg"><Link to="/detector">Try the AI detector</Link></Button>
              </div>
              <p className="mt-4 text-sm text-muted-foreground">Read this guide without signing in. Organization management requires an account.</p>
            </div>
            <figure className="rounded-2xl border bg-card p-6 shadow-sm">
              <figcaption className="mb-5 flex items-center gap-2 text-base font-semibold"><Workflow className="h-5 w-5 text-primary" aria-hidden="true" /> A responsible review workflow</figcaption>
              <ol className="space-y-3">
                {['Author submits a draft', 'Reviewer checks relevant signals', 'Editor considers evidence and context', 'Decision is recorded and communicated'].map((label, i) => <li key={label} className="flex items-center gap-3 rounded-lg border bg-muted/30 p-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">{i + 1}</span><span className="text-sm font-medium">{label}</span></li>)}
              </ol>
              <p className="mt-4 text-xs leading-relaxed text-muted-foreground">Illustrative workflow, not a screenshot or a representation of an automated approval system.</p>
            </figure>
          </div>
        </div>
      </section>
      <div className="border-b bg-muted/20"><nav aria-label="Page sections" className="mx-auto flex max-w-6xl flex-wrap gap-x-6 gap-y-3 px-4 py-4 text-sm font-medium md:px-6">{[['#who','Who it is for'],['#workflow','Review process'],['#tools','Tool selection'],['#pilot','Evaluation checklist'],['#policy','Review policy'],['#faq','FAQs']].map(([href,label]) => <a key={href} href={href} className="text-primary hover:underline">{label}</a>)}</nav></div>
      <section id="who" className={sectionClass}>
        <h2 className={headingClass}>AI content detection for teams and institutions</h2>
        <p className={'mt-4 max-w-3xl '+bodyClass}>Organizations have different standards for AI use. A marketing team may allow AI-assisted drafts while a course may restrict it for a particular assignment. Start with a written policy, then select checks that address the actual risk. A detector should support, not replace, the person accountable for the final decision.</p>
        <div className="mt-8 grid gap-5 md:grid-cols-2">{audiences.map(({icon: Icon,title,text,example}) => <article key={title} className="rounded-xl border bg-card p-6"><Icon className="mb-4 h-7 w-7 text-primary" aria-hidden="true" /><h3 className="text-xl font-semibold">{title}</h3><p className={'mt-3 '+bodyClass}>{text}</p><p className="mt-4 rounded-lg bg-muted/50 p-4 text-sm leading-relaxed"><strong>Example: </strong>{example}</p></article>)}</div>
      </section>
      <section id="workflow" className="border-y bg-muted/20"><div className={sectionClass}>
        <h2 className={headingClass}>A five-step content integrity workflow</h2>
        <p className={'mt-4 max-w-3xl '+bodyClass}>Use this process to make review decisions repeatable. Assign a reviewer and a decision owner before scanning, especially if a finding could affect a student, employee or contractor.</p>
        <ol className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-5">{steps.map((step,i) => <li key={step.title} className="rounded-xl border bg-card p-5"><span className="mb-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">{i+1}</span><h3 className="font-semibold">{step.title}</h3><p className={'mt-2 text-sm '+bodyClass}>{step.text}</p></li>)}</ol>
        <p className={'mt-6 '+bodyClass}>A practical review record includes the document version, applicable policy, checks performed, relevant passages, source evidence, the author’s response, reviewer and final outcome. Keep only what is needed for the review and apply your retention rules.</p>
      </div></section>
      <section id="tools" className={sectionClass}>
        <h2 className={headingClass}>Choose the right verification tool</h2>
        <p className={'mt-4 max-w-3xl '+bodyClass}>Different tools answer different questions. Combining unrelated scores into a single verdict can hide uncertainty; examine each result independently.</p>
        <div className="mt-7 overflow-x-auto rounded-xl border"><table className="w-full min-w-[620px] text-left text-sm"><caption className="sr-only">Content verification tools and how to interpret their results</caption><thead className="bg-muted"><tr><th scope="col" className="p-4">Tool</th><th scope="col" className="p-4">When to use it</th><th scope="col" className="p-4">How to interpret results</th></tr></thead><tbody>{tools.map(tool => <tr key={tool.href} className="border-t align-top"><th scope="row" className="p-4 font-semibold"><Link to={tool.href} className="text-primary hover:underline">{tool.title}</Link></th><td className="p-4 leading-relaxed">{tool.when}</td><td className="p-4 leading-relaxed text-muted-foreground">{tool.evidence}</td></tr>)}</tbody></table></div>
        <div className="mt-8 rounded-xl border p-6"><h3 className="flex items-center gap-2 text-xl font-semibold"><Users className="h-5 w-5 text-primary" aria-hidden="true" /> Organization management</h3><p className={'mt-3 '+bodyClass}>The account area supports organization records, member and workspace interfaces, and role configuration. Start by creating an organization, then evaluate available controls with a small group of authorized users. Confirm your plan, permissions and sharing behavior before a wider rollout; this page does not promise enterprise security certifications, unlimited usage, or specific integrations.</p><Link to="/organizations/manage" className="mt-4 inline-flex items-center gap-2 font-semibold text-primary hover:underline">Manage organizations <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></div>
      </section>
      <section id="pilot" className="border-y bg-muted/20"><div className={sectionClass}>
        <h2 className={headingClass}>How to evaluate an AI detector before organization-wide adoption</h2>
        <p className={'mt-4 '+bodyClass}>Run a pilot using documents representative of your own workflow. Label the samples by known provenance rather than detector output, including independently authored text, permitted AI-assisted drafts and fully generated text. Use examples of different lengths, languages and writing styles. Obtain permission and avoid sensitive data.</p>
        <div className="mt-7 grid gap-4 md:grid-cols-2">{[
          ['False positives','How often known human writing is flagged. Break down results by genre and language rather than relying on one overall rate.'],
          ['Missed detections','How often known generated text is not flagged. Record mixed or edited samples separately; they are not the same as fully generated text.'],
          ['Reviewer effort','Measure time spent interpreting results, checking sources and resolving disagreements. A score alone does not establish operational value.'],
          ['Governance & integration','Confirm who can access results, how accounts and records are managed, what data is retained, and whether pricing and integration limits fit your process.'],
        ].map(([label,detail]) => <div key={label} className="rounded-xl border bg-card p-5"><h3 className="flex items-center gap-2 font-semibold"><CheckCircle2 className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />{label}</h3><p className={'mt-2 '+bodyClass}>{detail}</p></div>)}</div>
        <div className="mt-6 rounded-xl border bg-card p-6"><h3 className="font-semibold text-lg">Illustrative pilot: understand the base rate</h3><p className={'mt-3 '+bodyClass}>Imagine 100 documents, of which 10 are known AI-generated and 90 are known human-written. A hypothetical detector flags eight generated documents and nine human documents. It finds eight of ten generated samples, but only eight of its 17 flags are true positives. Even with useful detection capability, automatic rejection would wrongly reject nine human documents. These invented numbers illustrate the arithmetic, not measured AIDetector.cx accuracy.</p></div>
      </div></section>
      <section id="policy" className={sectionClass}>
        <h2 className={headingClass}>A fair AI review policy for organizations</h2>
        <p className={'mt-4 '+bodyClass}>Detection scores are estimates, not proof. Research by Liang and colleagues in 2023 found that several detectors misclassified many English essays written by non-native speakers. The results concerned the tested tools and samples, not every current detector. This is a reason to test for unfair outcomes locally and avoid decisions based on scores alone.</p>
        <div className="mt-6 grid gap-5 md:grid-cols-2"><div className="rounded-xl border p-6"><h3 className="flex items-center gap-2 font-semibold text-lg"><ShieldCheck className="h-5 w-5 text-primary" aria-hidden="true" /> Review safeguards</h3><ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed"><li>Publish clear rules about allowed assistance and disclosure.</li><li>Use the same review procedure for comparable submissions.</li><li>Do not treat formulaic writing or limited English fluency as evidence of misconduct.</li><li>Give authors a chance to explain or correct findings.</li><li>Require a human decision before any consequential action.</li></ul></div><div className="rounded-xl border p-6"><h3 className="flex items-center gap-2 font-semibold text-lg"><FileSearch className="h-5 w-5 text-primary" aria-hidden="true" /> Data handling checklist</h3><ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed"><li>Submit only content you are authorized to process.</li><li>Remove unnecessary personal details and confidential information.</li><li>Review access permissions before sharing reports.</li><li>Define retention and deletion rules with your organization.</li><li>Read the <Link to="/privacy" className="text-primary underline">privacy policy</Link> and <Link to="/terms" className="text-primary underline">terms of service</Link> before adoption.</li></ul></div></div>
        <h3 className="mt-8 text-xl font-semibold">Example policy wording</h3><blockquote className="mt-3 border-l-4 border-primary bg-muted/30 p-5 leading-relaxed">We use automated content checks to identify material for further review. Results are not conclusive evidence of authorship or misconduct. Reviewers consider source material, drafting evidence, policy requirements and the author’s response before reaching a decision.</blockquote>
        <p className="mt-3 text-sm text-muted-foreground">Adapt this illustrative wording to your organization's rules and obtain the necessary internal approvals.</p>
        <div className="mt-7 border-t pt-6"><h3 className="font-semibold">Further reading and evidence</h3><ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed"><li><a href="https://doi.org/10.1016/j.patter.2023.100779" className="text-primary underline">Liang et al. (2023), GPT detectors are biased against non-native English writers</a> — peer-reviewed evidence about limitations and fairness.</li><li><a href="https://hai.stanford.edu/news/ai-detectors-biased-against-non-native-english-writers" className="text-primary underline">Stanford HAI research overview</a> — accessible explanation of the study and its implications.</li><li><Link to="/guides/understanding-ai-detection-scores" className="text-primary underline">Understanding AI detection scores</Link> — guidance for interpreting results.</li><li><Link to="/research/avoid-false-positives-institutional-ai-detectors" className="text-primary underline">Avoiding false positives in institutional AI detection</Link> — additional review guidance.</li></ul><p className="mt-4 text-xs text-muted-foreground">Published by AIDetector.cx as product education. Examples are illustrative, not customer testimonials or performance benchmarks. <Link to="/about" className="text-primary underline">About us</Link> · <Link to="/contact" className="text-primary underline">Contact us</Link></p></div>
      </section>
      <section id="faq" className="border-y bg-muted/20"><div className={sectionClass}><h2 className={headingClass}>Frequently asked questions</h2><div className="mt-6 divide-y rounded-xl border bg-card">{faqs.map(([question,answer]) => <div key={question} className="p-5"><h3 className="font-semibold">{question}</h3><p className={'mt-2 '+bodyClass}>{answer}</p></div>)}</div></div></section>
      <section className={sectionClass}><div className="rounded-2xl border bg-primary/5 p-7 md:p-10"><h2 className={headingClass}>Start with a workflow that fits your organization</h2><p className={'mt-3 max-w-3xl '+bodyClass}>Try a relevant public tool, evaluate results using the checklist above, and explore organization management when your team is ready. Contact us for questions about organizational use and current plan availability.</p><div className="mt-6 flex flex-wrap gap-3"><Button asChild><Link to="/organizations/manage">Open workspace</Link></Button><Button asChild variant="outline"><Link to="/pricing">View pricing</Link></Button><Button asChild variant="outline"><Link to="/contact">Contact us</Link></Button></div></div></section>
    </MainLayout>
  );
}
