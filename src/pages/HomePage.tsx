import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import TestimonialsAndEntitySection from '@/components/trust/TestimonialsAndEntitySection';
import { applicationEntity, organizationEntity } from '@/lib/trustEvidence';
import RouteErrorBoundary from '@/components/RouteErrorBoundary';
import { Component, lazy, Suspense, type ReactNode } from 'react';
import MainLayout from '@/components/layouts/MainLayout';
import HomeDetectorShortcut from '@/components/home/HomeDetectorShortcut';
import HeroSection from '@/components/home/HeroSection';
import HomeSEOAssistantCTA from '@/components/home/HomeSEOAssistantCTA';
import PageMeta from '@/components/common/PageMeta';
import { useAuth } from '@/contexts/AuthContext';
import { PersonalizedHome } from '@/components/personalization/PersonalizedHome';
import FAQSection, { FAQ_DATA } from '@/components/home/FAQSection';
import { YOUTUBE_METADATA } from '@/components/promo/YouTubeSchemaDrawer';

const PromoVideoSection = lazy(() => import('@/components/home/PromoVideoSection'));
const TwoPerspectivesSection = lazy(() => import('@/components/home/TwoPerspectivesSection'));
const MultilingualSection = lazy(() => import('@/components/home/MultilingualSection'));
const HowItWorksSection = lazy(() => import('@/components/home/HowItWorksSection'));
const SentenceLevelSection = lazy(() => import('@/components/home/SentenceLevelSection'));
const ChatGPTSection = lazy(() => import('@/components/home/ChatGPTSection'));
const AudienceIntentSection = lazy(() => import('@/components/home/AudienceIntentSection'));
const AccuracySection = lazy(() => import('@/components/home/AccuracySection'));
const CapabilitiesSection = lazy(() => import('@/components/home/CapabilitiesSection'));
const ResponsibleVerificationSection = lazy(() => import('@/components/home/ResponsibleVerificationSection'));
const ProductSuiteSection = lazy(() => import('@/components/home/ProductSuiteSection'));
const SEOAuthoritySection = lazy(() => import('@/components/home/SEOAuthoritySection'));
const NewsletterComponent = lazy(() => import('@/components/home/NewsletterComponent').then((m) => ({ default: m.NewsletterComponent })));
const CTASection = lazy(() => import('@/components/home/CTASection'));

// Suspense handles pending imports. A rejected import must stay local to
// its own section so the hero, FAQ and Helmet tags remain mounted.
class LazySection extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) return <span hidden data-home-section-failed="" />;
    return <Suspense fallback={<div className="h-16" />}>{this.props.children}</Suspense>;
  }
}

const SCHEMAS = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'AIDetector.cx',
    url: 'https://aidetector.cx/',
    description: 'AI detector & Free AI checker for ChatGPT (GPT-6.3), Gemini and Claude. Get dual detection modes, 19+ languages and explainable sentence-level results.',
  },
  {
    '@context': 'https://schema.org',
    ...organizationEntity,
    name: 'AIDetector.cx',
    url: 'https://aidetector.cx/',
    logo: {
      '@type': 'ImageObject',
      url: 'https://aidetector.cx/brand/aidetector-icon.png',
      contentUrl: 'https://aidetector.cx/brand/aidetector-icon.png',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      url: 'https://aidetector.cx/contact',
    },
  },
  {
    '@context': 'https://schema.org',
    ...applicationEntity,
    name: 'AIDetector.cx',
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Web',
    url: 'https://aidetector.cx/',
    description: 'AI detector & Free AI checker for ChatGPT (GPT-6.3), Gemini and Claude. Get dual detection modes, 19+ languages and explainable sentence-level results.',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD', availability: 'https://schema.org/InStock' },
    featureList: [
      'Free AI Detector',
      'ChatGPT Detector',
      'AI Content Detector',
      'AI Checker',
      'AI Text Detector',
      'AI Writing Detector',
      'Balanced AI Detection',
      'High-Sensitivity AI Detection',
      'Multilingual AI Detector',
      'English AI Detector',
      'Spanish AI Detector',
      'Arabic AI Detector',
      'French AI Detector',
      'German AI Detector',
      'Sentence-Level AI Detection',
      'AI/Human/Mixed Classification',
      'Explainable Results',
      'AI Detector for Students',
      'AI Detector for Teachers',
      'AI Essay Detector',
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_DATA.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'AIDetector.cx',
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    url: 'https://aidetector.cx/',
    image: 'https://aidetector.cx/brand/aidetector-detection-results.webp',
    description: 'AI detector & Free AI checker for ChatGPT (GPT-6.3), Gemini and Claude. Get dual detection modes, 19+ languages and explainable sentence-level results.',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  },
  YOUTUBE_METADATA.schemaJsonLd,
];

export default function HomePage() {
  const { user } = useAuth();
  const location = useLocation();
  useEffect(() => {
    if (location.hash !== '#detector-input') return;
    const tab = document.getElementById('home-text-tab');
    if (tab?.getAttribute('aria-pressed') === 'false') tab.click();
    const frame = requestAnimationFrame(() => {
      const input = document.getElementById('detector-input');
      input?.focus({ preventScroll: true });
      input?.scrollIntoView({ block: 'center' });
    });
    return () => cancelAnimationFrame(frame);
  }, [location.hash, location.key]);

  return (
    <>
      <PageMeta
        title="AI Detector: Free AI Checker For ChatGPT, Gemini & GPT-6.3"
        description="AI detector & Free AI checker for ChatGPT (GPT-6.3), Gemini and Claude. Get dual detection modes, 19+ languages and explainable sentence-level results."
        canonicalUrl="https://aidetector.cx/"
        ogImage="https://aidetector.cx/brand/aidetector-home-og.webp"
        robots="index, follow, max-image-preview:large"
        ogTitle="AI Detector: Free AI Checker For ChatGPT, Gemini & GPT-6.3"
        schemas={SCHEMAS}
      />
      <RouteErrorBoundary>
        <MainLayout>
          <div className="flex flex-col w-full">
            {user && <PersonalizedHome />}
            {/* 1. First Section: Working Detector + Preserved Hero Introduction & Badges */}
            <HeroSection />
            <section className="mx-auto w-full max-w-6xl px-4 py-6 md:px-6">
              <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
                <div><h2 className="text-lg font-bold">AI Detector for Chrome</h2><p className="text-sm text-muted-foreground">Detect AI-generated text and humanize content directly in your browser.</p></div>
                <a href="https://chrome.google.com/webstore/detail/bipkiipijfoiigmlbcgkcaoimeffhala" target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90"><img src="/brand/chrome-logo.svg" alt="" width="24" height="24" className="rounded" />Add to Chrome — Free</a>
              </div>
            </section>

            {/* Contextual CTA for SEO Assistant / AI Checker for Bloggers */}
            <HomeSEOAssistantCTA />

            {/* 2. How Detection Works & Interpreting Existing Modes */}
            <LazySection><TwoPerspectivesSection /></LazySection>
            <LazySection><MultilingualSection /></LazySection>
            <LazySection><HowItWorksSection /></LazySection>

            {/* 3. Product Demonstration Video (Placed after How It Works) */}
            <LazySection><PromoVideoSection /></LazySection>

            <LazySection><SentenceLevelSection /></LazySection>
            <LazySection><ChatGPTSection /></LazySection>

            {/* 3. Relevant Active Tools Suite & Use Cases */}
            <LazySection><ProductSuiteSection /></LazySection>
            <LazySection><AudienceIntentSection /></LazySection>

            {/* 4. Verification and Authorship Features */}
            <LazySection><ResponsibleVerificationSection /></LazySection>

            {/* 5. Enterprise API and Supported Integrations */}
            <LazySection><SEOAuthoritySection /></LazySection>

            {/* 6. Evidence-backed Accuracy, Limitations, FAQs, and Newsletter */}
            <LazySection><AccuracySection /></LazySection>
            <LazySection><CapabilitiesSection /></LazySection>
            <FAQSection />
            <LazySection><NewsletterComponent /></LazySection>
            <LazySection><CTASection /></LazySection>
            <TestimonialsAndEntitySection />
          </div>
          <HomeDetectorShortcut />
        </MainLayout>
      </RouteErrorBoundary>
    </>
  );
}
