import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, ClipboardList, FileText, Layers, Search, ShieldCheck } from 'lucide-react';
import MainLayout from '@/components/layouts/MainLayout';
import PageMeta from '@/components/common/PageMeta';
import { Button } from '@/components/ui/button';

const url = 'https://aidetector.cx/content-studio';
const title = 'AI Content Studio: SEO Article Writer | AIDetector.cx';
const description = 'Plan, draft and optimize SEO articles in a guided 12-step AI content studio. Review keywords, outlines, readability, internal links and publishing assets.';

const stages = [
  { name: 'Research', icon: Search, steps: [
    ['Keyword analysis', 'Define your target keyword, audience, market and search intent. Review suggested related terms before choosing which belong in your article.'],
    ['SERP analysis', 'Review competitor topics and search-result information to identify reader questions and possible coverage gaps. Verify important observations independently.'],
    ['Content brief', 'Turn your research into a focused brief with a proposed title, description and article direction.'],
  ] },
  { name: 'Plan and write', icon: FileText, steps: [
    ['Article outline', 'Arrange the main sections in a logical order and decide which examples or sources each section needs.'],
    ['E-E-A-T configuration', 'Plan how to communicate experience, expertise, author context and reliable evidence. Do not invent credentials or first-hand experience.'],
    ['Article generation', 'Develop a draft from the outline. Edit the wording, check claims and contribute your own knowledge instead of publishing generated text unreviewed.'],
  ] },
  { name: 'Refine', icon: Layers, steps: [
    ['Humanization', 'Review phrasing and readability while preserving meaning. Check the revised copy for factual changes and unintended omissions.'],
    ['SEO optimization', 'Review keyword usage, clarity and headings. Make improvements that help the reader rather than repeating keywords for a score.'],
    ['Internal linking', 'Review relevant links to your existing resources and check that each destination is useful, accessible and accurate.'],
  ] },
  { name: 'Prepare for publishing', icon: ClipboardList, steps: [
    ['FAQ generation', 'Draft answers to genuine audience questions. Remove repetitive questions and verify each answer.'],
    ['SEO assets', 'Prepare page titles, descriptions and other available publishing assets. Edit them to accurately describe the final article.'],
    ['SEO audit', 'Review the available content and SEO scores, address substantive issues and decide when the draft is ready for editorial approval.'],
  ] },
];

const faqs = [
  ['What is Content Studio?', 'Content Studio is a guided AI-assisted article writing workspace within AIDetector.cx. It combines planning, drafting, editing and SEO review into 12 steps. It is designed for an editorial process, not automatic publication.'],
  ['How is it different from the SEO Assistant?', 'Content Studio takes an article from keyword research through a structured drafting and review workflow. The SEO Assistant focuses on analyzing and improving content you already have. You can use either tool independently.'],
  ['Do I need an account?', 'Yes. The public overview is available without signing in. To create, save or resume an article, open the workspace and sign in to your AIDetector.cx account. Available usage depends on your plan.'],
  ['Can it guarantee Google rankings?', 'No. SEO suggestions and content scores are review aids. Rankings depend on usefulness, competition, technical accessibility, external signals and other factors. Verify suggestions and prioritize readers.'],
  ['Does Content Studio publish articles automatically?', 'No. The workflow helps you prepare and review a draft. You remain responsible for verifying sources, editing the content and deciding whether and where to publish it.'],
  ['Can I use AI-assisted drafts for SEO?', 'AI assistance can support planning and editing, but the finished article should provide genuine value and accurate information. Avoid producing repetitive pages solely to manipulate rankings. Review the applicable editorial and search policies.'],
];

const schema = [
  { '@context': 'https://schema.org', '@type': 'WebPage', name: title, description, url, isPartOf: { '@type': 'WebSite', name: 'AIDetector.cx', url: 'https://aidetector.cx/' } },
  { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://aidetector.cx/' },
    { '@type': 'ListItem', position: 2, name: 'Content Studio', item: url },
  ] },
];

export default function ContentStudioLandingPage() {
  return (
    <MainLayout>
      <PageMeta title={title} description={description} canonicalUrl={url} schemas={schema} />
      <div className="bg-background text-foreground">
        <section className="border-b border-border bg-gradient-to-b from-primary/10 to-background">
          <div className="mx-auto max-w-7xl px-4 py-12 md:px-6 md:py-20">
            <nav aria-label="Breadcrumb" className="mb-8 text-sm text-muted-foreground">
              <Link to="/" className="hover:text-primary">Home</Link><span aria-hidden="true"> / </span><span>Content Studio</span>
            </nav>
            <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
              <div className="space-y-6">
                <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary"><BookOpen className="h-4 w-4" aria-hidden="true" /> AI-assisted editorial workflow</span>
                <h1 className="text-4xl font-extrabold tracking-tight text-balance md:text-5xl lg:text-6xl">AI Content Studio for SEO article writing</h1>
                <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">Turn a topic into a structured, reviewable article with a guided 12-step workflow. Research keywords, build a brief, develop your draft, refine readability and prepare SEO assets in one workspace.</p>
                <div className="flex flex-wrap gap-3">
                  <Button asChild size="lg"><Link to="/content-studio/workspace">Open Content Studio <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" /></Link></Button>
                  <Button asChild variant="outline" size="lg"><a href="#workflow">Explore the workflow</a></Button>
                </div>
                <p className="text-sm text-muted-foreground">Account required to create and save articles. You control the final draft and publication.</p>
              </div>
              <div className="rounded-2xl border border-border bg-card p-5 shadow-lg md:p-7">
                <div className="mb-5 flex items-center justify-between gap-2 border-b border-border pb-4">
                  <div><p className="text-xs uppercase tracking-wider text-muted-foreground">Illustrative workflow preview</p><p className="mt-1 font-semibold">Your article journey</p></div>
                  <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">12 steps</span>
                </div>
                <ol className="space-y-3">
                  {stages.map((stage, i) => <li key={stage.name} className="flex items-center gap-3 rounded-xl border border-border p-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><stage.icon className="h-5 w-5" aria-hidden="true" /></span>
                    <div className="flex-1"><p className="font-semibold">{stage.name}</p><p className="text-xs text-muted-foreground">{stage.steps.map(step => step[0]).join(' · ')}</p></div>
                    <span className="text-xs font-medium text-muted-foreground">{i * 3 + 1}–{i * 3 + 3}</span>
                  </li>)}
                </ol>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-14 md:px-6 md:py-20" id="workflow">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-wider text-primary">From idea to editorial review</p>
            <h2 className="mt-3 text-3xl font-bold md:text-4xl">A guided 12-step SEO article creation workflow</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">A strong article starts with a reader's need. Each phase helps you make decisions about structure, evidence and clarity rather than relying on a single prompt. Save your draft and resume the process in your account.</p>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {stages.map((stage, i) => <div key={stage.name} className="rounded-2xl border border-border bg-card p-6">
              <div className="mb-5 flex items-center gap-3"><stage.icon className="h-6 w-6 text-primary" aria-hidden="true" /><h3 className="text-xl font-bold">{stage.name}</h3></div>
              <ol start={i * 3 + 1} className="space-y-5">
                {stage.steps.map(([name, detail], j) => <li key={name} className="flex gap-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">{i * 3 + j + 1}</span><div><h4 className="font-semibold">{name}</h4><p className="mt-1 text-sm leading-relaxed text-muted-foreground">{detail}</p></div></li>)}
              </ol>
            </div>)}
          </div>
        </section>

        <section className="border-y border-border bg-muted/30">
          <div className="mx-auto max-w-7xl px-4 py-14 md:px-6">
            <h2 className="text-3xl font-bold">Built for content professionals who review before publishing</h2>
            <div className="mt-7 grid gap-5 md:grid-cols-3">
              {[
                ['Bloggers and publishers', 'Plan a useful article around search intent, add original examples, and review the draft for gaps before publishing.'],
                ['SEO teams and agencies', 'Organize briefs and outlines consistently across assignments. Review titles, internal links and content quality before client delivery.'],
                ['Freelance writers and editors', 'Use the structured process to organize drafts and revisions, while following client requirements and editorial standards.'],
              ].map(([name, detail]) => <div key={name} className="rounded-xl border border-border bg-background p-6"><h3 className="font-bold">{name}</h3><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{detail}</p></div>)}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-14 md:px-6">
          <h2 className="text-3xl font-bold">Content Studio vs. a one-click AI article generator</h2>
          <p className="mt-3 max-w-3xl leading-relaxed text-muted-foreground">Generating text is only one part of publishing. A guided workflow creates checkpoints where you can improve a draft, validate evidence and decide what is ready for readers.</p>
          <div className="mt-6 overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-[560px] text-left text-sm"><thead className="bg-muted/60"><tr><th scope="col" className="p-4">Task</th><th scope="col" className="p-4">Single-prompt workflow</th><th scope="col" className="p-4">Content Studio</th></tr></thead><tbody>
              {[
                ['Planning', 'A single instruction may combine several decisions', 'Dedicated keyword, brief and outline stages'],
                ['Drafting', 'Review happens after the draft is generated', 'Structured drafting and refinement stages'],
                ['SEO review', 'May require a separate process', 'Dedicated SEO review, links, FAQs and assets'],
                ['Publication', 'Depends on the tool and user', 'User reviews and decides when to publish'],
              ].map(row => <tr key={row[0]} className="border-t border-border">{row.map((cell, i) => i === 0 ? <th key={i} scope="row" className="p-4 font-semibold">{cell}</th> : <td key={i} className="p-4 text-muted-foreground">{cell}</td>)}</tr>)}
            </tbody></table>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 pb-14 md:px-6">
          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-6 md:p-9">
            <div className="flex items-center gap-3"><ShieldCheck className="h-6 w-6 text-primary" aria-hidden="true" /><h2 className="text-2xl font-bold">Publish responsibly, with human oversight</h2></div>
            <p className="mt-4 leading-relaxed text-muted-foreground">AI-generated drafts may contain inaccurate claims, invented citations or generic explanations. Check original sources, add meaningful expertise and avoid representing generated material as personal experience. SEO scores cannot guarantee rankings. Your private workspace is separate from this public overview; article drafts are not intended for search indexing.</p>
            <ul className="mt-5 grid gap-3 text-sm md:grid-cols-2">
              {['Verify claims and citations before publishing', 'Use original examples and meaningful context', 'Review suggested links and metadata', 'Follow your editorial and client requirements'].map(item => <li key={item} className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />{item}</li>)}
            </ul>
          </div>
        </section>

        <section className="border-y border-border bg-muted/30">
          <div className="mx-auto max-w-7xl px-4 py-14 md:px-6">
            <h2 className="text-3xl font-bold">Continue your content review</h2>
            <p className="mt-3 text-muted-foreground">Use these complementary tools for additional checks as needed.</p>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {[['SEO Assistant', '/seo-assistant', 'Review an existing draft for readability, headings and keyword usage.'], ['AI Checker for Bloggers', '/ai-checker-for-bloggers', 'Explore a content review workflow for writers and publishers.'], ['Plagiarism Checker', '/plagiarism-checker', 'Review potential source similarity and attribution concerns.'], ['AI Detector', '/detector', 'Examine AI-writing signals without treating a score as proof of authorship.'], ['Citation Verifier', '/citation-verifier', 'Review references and verify important claims against original sources.'], ['Products and Services', '/services', 'Explore the wider AIDetector.cx content intelligence toolkit.']].map(([name, href, detail]) => <Link key={href} to={href} className="rounded-xl border border-border bg-background p-5 transition-colors hover:border-primary/60"><h3 className="flex items-center justify-between gap-2 font-semibold text-primary">{name}<ArrowRight className="h-4 w-4" aria-hidden="true" /></h3><p className="mt-2 text-sm text-muted-foreground">{detail}</p></Link>)}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-4 py-14 md:px-6">
          <h2 className="text-3xl font-bold">Frequently asked questions</h2>
          <div className="mt-7 space-y-6">
            {faqs.map(([question, answer]) => <div key={question} className="border-b border-border pb-5"><h3 className="font-semibold">{question}</h3><p className="mt-2 leading-relaxed text-muted-foreground">{answer}</p></div>)}
          </div>
          <div className="mt-8 rounded-2xl border border-border bg-card p-7 text-center">
            <h2 className="text-2xl font-bold">Start your next article with a plan</h2>
            <p className="mx-auto mt-3 max-w-xl text-muted-foreground">Open your workspace to create an article or resume an existing draft. Review the available plans before choosing the usage that suits your work.</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3"><Button asChild><Link to="/content-studio/workspace">Open workspace <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" /></Link></Button><Button asChild variant="outline"><Link to="/pricing">View plans</Link></Button></div>
          </div>
        </section>
      </div>
    </MainLayout>
  );
}
