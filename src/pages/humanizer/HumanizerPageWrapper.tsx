import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import PageMeta from '@/components/common/PageMeta';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Wand2, Shield, CheckCircle2, Zap, Lock, Globe, ArrowRight,
  FileText, UserCheck, BookOpen, Clock
} from 'lucide-react';
import HumanizerPage from './HumanizerPage';
import { PageLeadCapture } from '@/components/lead-capture/PageLeadCapture';

const HumanizerSections = lazy(() => import('./HumanizerSections'));

// ─── SEO Schemas ─────────────────────────────────────────────────────────────
const SCHEMAS = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'AI Humanizer – Transform AI Writing into Natural Human Content | AIDetector.cx',
    description: 'AI humanizer for editing AI-assisted drafts from ChatGPT, GPT-5.5, Claude, Gemini, DeepSeek, Grok and Llama with tone and readability controls.',
    url: 'https://aidetector.cx/humanizer',
    inLanguage: 'en',
    dateModified: '2026-06-01',
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://aidetector.cx' },
        { '@type': 'ListItem', position: 2, name: 'AI Humanizer', item: 'https://aidetector.cx/humanizer' },
      ],
    },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'AIDetector.cx – AI Humanizer',
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Web',
    url: 'https://aidetector.cx/humanizer',
    description: 'AI text humanizer for improving clarity, flow and readability with meaning-preserving controls.',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD', availability: 'https://schema.org/InStock' },
    featureList: [
      'AI Text Humanization', 'ChatGPT Rewriter', 'GPT-5.5 Rewriting',
      'Tone Control', 'Reading Level Adjustment', 'Fact Preservation',
      'SEO Keyword Preservation', 'Multi-language Support', 'API Access',
      'Writing Quality Dashboard', 'Sentence Flow Analysis',
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'AIDetector.cx',
    url: 'https://aidetector.cx',
    logo: 'https://aidetector.cx/logo.png',
    description: 'Developers of AI humanization, AI detection and writing quality tools.',
    contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', url: 'https://aidetector.cx/contact' },
  },
  {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: 'How to Humanize AI-Generated Text',
    description: 'Refine AI-assisted text for readability using AIDetector.cx in four steps.',
    totalTime: 'PT1M',
    step: [
      { '@type': 'HowToStep', position: 1, name: 'Paste AI Text', text: 'Paste your ChatGPT, GPT-5.5, Gemini, Claude, DeepSeek, Grok, or Llama output into the editor.' },
      { '@type': 'HowToStep', position: 2, name: 'Configure Options', text: 'Choose humanization level (Light, Balanced, Advanced, Maximum), writing tone, reading level, and preservation settings.' },
      { '@type': 'HowToStep', position: 3, name: 'Humanize', text: 'Click Humanize Text to revise phrasing, tone and flow.' },
      { '@type': 'HowToStep', position: 4, name: 'Review & Export', text: 'Review the live quality dashboard, compare before and after, then copy or download your humanized content.' },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, item: 'https://aidetector.cx', name: 'Home' },
      { '@type': 'ListItem', position: 2, item: 'https://aidetector.cx/humanizer', name: 'AI Humanizer' },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'What is an AI humanizer?',
        acceptedAnswer: { '@type': 'Answer', text: 'An AI humanizer is a tool that revises AI-assisted text for readability by adjusting sentence structure, vocabulary, rhythm and tone.' },
      },
      {
        '@type': 'Question',
        name: 'How does an AI humanizer work?',
        acceptedAnswer: { '@type': 'Answer', text: 'AI humanizers analyze statistical patterns in text — perplexity, burstiness, sentence entropy, and token probability — that distinguish AI output from human writing. They then rewrite the content at the sentence and phrase level to inject natural variation, idiomatic phrasing, and authentic voice.' },
      },
      {
        '@type': 'Question',
        name: 'Does humanizing AI text preserve the original meaning?',
        acceptedAnswer: { '@type': 'Answer', text: 'Yes. AIDetector.cx uses meaning-preserving rewriting algorithms. Enable "Preserve Keywords" and "Preserve Formatting" to protect critical facts, statistics, named entities, and structural elements through the rewrite.' },
      },
      {
        '@type': 'Question',
        name: 'What AI models does the humanizer support?',
        acceptedAnswer: { '@type': 'Answer', text: 'AIDetector.cx humanizes output from ChatGPT (all versions), GPT-5.5, Claude (all versions), Gemini, DeepSeek, Grok, Llama, Mistral, Copilot, and any other AI writing model.' },
      },
      {
        '@type': 'Question',
        name: 'Is my content private when I use the humanizer?',
        acceptedAnswer: { '@type': 'Answer', text: 'Text is sent for processing, and inputs and results may be retained to support rewriting jobs and history. See our Privacy Policy for retention, data handling and deletion options.' },
      },
    ],
  },
];

// ─── Trust Strip ─────────────────────────────────────────────────────────────
const TRUST_ITEMS = [
  { icon: FileText, label: 'Multiple rewrite styles' },
  { icon: CheckCircle2, label: 'Supports all major AI models' },
  { icon: UserCheck, label: 'Preserves original meaning' },
  { icon: Zap, label: 'Adjustable rewrite levels' },
  { icon: Lock, label: 'Privacy-first processing' },
  { icon: Globe, label: '20+ languages supported' },
  { icon: BookOpen, label: '4 humanization levels' },
  { icon: Clock, label: 'Reading time metrics' },
];

// ─── Component ────────────────────────────────────────────────────────────────
export default function HumanizerPageWrapper() {
  const scrollToTool = () => {
    document.getElementById('humanizer-tool')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      {/* Lead capture triggers for humanizer context */}
      <PageLeadCapture
        context="humanizer"
        scrollPercent={75}
        timeSeconds={60}
        showSticky={false}
        stickyLabel="Save Your Rewritten Content"
        stickySubLabel="Free account — no credit card"
      />
      <PageMeta
        title="AI Humanizer – Transform AI Writing into Natural Human Content | AIDetector.cx"
        description="Refine AI-assisted writing with tone, reading-level and readability controls designed to preserve meaning."
        canonicalUrl="https://aidetector.cx/humanizer"
        ogTitle="AI Humanizer – Transform AI Writing into Natural Human Content | AIDetector.cx"
        ogDescription="Convert AI-generated text from any model into natural, authentic writing. Live quality dashboard, 8 tone options, reading level control, fact preservation. Free to start."
        schemas={SCHEMAS}
      />

      {/* ── Breadcrumb ──────────────────────────────────────────────────── */}
      <nav aria-label="Breadcrumb" className="bg-muted/40 border-b border-border/50">
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-2 flex items-center gap-2 text-xs text-muted-foreground">
          <Link to="/" className="hover:text-primary transition-colors">Home</Link>
          <span aria-hidden="true">/</span>
          <span className="text-foreground font-medium">AI Humanizer</span>
        </div>
      </nav>

      {/* ── Hero ────────────────────────────────────────────────────────── */}
      <section
        className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-background to-background pt-10 pb-6 px-4 md:px-6"
        aria-labelledby="humanizer-hero-heading"
      >
        {/* decorative background orbs */}
        <div aria-hidden="true" className="pointer-events-none absolute -top-32 -right-32 w-96 h-96 rounded-full bg-primary/5 blur-3xl z-0" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-16 -left-16 w-64 h-64 rounded-full bg-primary/5 blur-2xl z-0" />

        <div className="relative z-10 max-w-6xl mx-auto">
          <div className="max-w-3xl">
            <Badge variant="secondary" className="mb-4 text-xs font-semibold">
              AI-assisted writing refinement
            </Badge>

            <h1
              id="humanizer-hero-heading"
              className="text-3xl md:text-4xl lg:text-5xl font-extrabold leading-tight text-balance mb-5"
            >
              AI Humanizer –{' '}
              <span className="text-primary">Transform AI Writing</span>{' '}
              into Natural Human Content
            </h1>

            <p className="text-base md:text-lg text-muted-foreground leading-relaxed mb-6 max-w-2xl text-pretty">
              Convert AI-generated text from <strong>ChatGPT</strong>, <strong>GPT-5.5</strong>,{' '}
              <strong>Claude</strong>, <strong>Gemini</strong>, <strong>DeepSeek</strong>,{' '}
              <strong>Grok</strong>, <strong>Llama</strong> and other AI models into natural,
              authentic writing while preserving meaning and improving readability.
              The professional <strong>AI text humanizer</strong> and{' '}
              <strong>AI content rewriter</strong> for writers, students and content teams using AI assistance responsibly.
            </p>

            <div className="flex flex-wrap gap-3 mb-8">
              <Button
                size="lg"
                className="gap-2 font-semibold shadow-md"
                onClick={scrollToTool}
                aria-label="Scroll to humanizer tool"
              >
                <Wand2 className="w-4 h-4" aria-hidden="true" />
                Humanize Text
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="gap-2 font-semibold"
                onClick={scrollToTool}
                aria-label="Paste AI content into the editor"
              >
                <FileText className="w-4 h-4" aria-hidden="true" />
                Paste AI Content
              </Button>
              <Button size="lg" variant="ghost" className="gap-2" asChild>
                <Link to="/detector">
                  Check AI Score First
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>

            {/* Trust strip */}
            <div
              className="flex flex-wrap gap-x-5 gap-y-2"
              aria-label="Trust indicators"
            >
              {TRUST_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Icon className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ── Humanizer Tool (preserved exactly as-is) ────────────────────── */}
      <div id="humanizer-tool">
        <HumanizerPage />
      </div>

      {/* ── Marketing sections — lazy-loaded below the fold ─────────────── */}
      <Suspense fallback={<div className="h-32" aria-hidden="true" />}>
        <HumanizerSections />
      </Suspense>

      {/* ── Sticky mobile CTA ────────────────────────────────────────────── */}
      <div
        className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-background/95 backdrop-blur border-t border-border px-4 py-3"
        aria-label="Quick access to humanizer"
      >
        <Button className="w-full gap-2 font-semibold" onClick={scrollToTool}>
          <Wand2 className="w-4 h-4" aria-hidden="true" />
          Humanize AI Text Free
        </Button>
      </div>
    </>
  );
}
