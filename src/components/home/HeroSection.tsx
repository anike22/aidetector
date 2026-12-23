import { useUI } from '@/components/LanguageSelector';
import { lazy, Suspense, useState } from 'react';
import { Activity, Languages, Play, Shield, Zap } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import HomeDetectorTools from './HomeDetectorTools';
import HeroTrustStrip from '@/components/trust/HeroTrustStrip';
import { findBenchmarkSample } from '@/lib/benchmarkDemoSamples';
import { Button } from '@/components/ui/button';
const PromoVideoModal = lazy(() => import('@/components/promo/PromoVideoModal').then(m => ({ default: m.PromoVideoModal })));
const BADGES = ['Advanced Multilingual AI Detection', 'Dual Detection', 'Sentence Analysis', 'Explainable Results'];

export default function HeroSection() {
  const { t } = useUI();
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const location = useLocation();
  const sample = findBenchmarkSample(new URLSearchParams(location.search).get('benchmarkSample'));

  return (
    <section className="relative pt-3 sm:pt-4 md:pt-6 pb-12 md:pb-16 overflow-clip bg-background">
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
      <div className="absolute -top-[300px] left-1/2 -translate-x-1/2 w-[600px] h-[400px] opacity-15 bg-primary rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-6xl mx-auto px-3 sm:px-4 md:px-6 relative z-10">
        {/* Compact Headline */}
        <div className="text-center max-w-3xl mx-auto mb-3 sm:mb-4">
          <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-extrabold tracking-tight text-foreground leading-tight text-balance">
            {t("AI Detector for")} <span className="text-primary">{t("ChatGPT, AI & Human-Written Content")}</span>
          </h1>
          <p className="mt-2 mx-auto max-w-2xl px-2 text-sm sm:text-base leading-relaxed text-muted-foreground text-balance">
            {t("Free AI Detector — Check your text below for ChatGPT, Claude, and Gemini patterns with instant, sentence-by-sentence accuracy.")}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 mt-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsVideoModalOpen(true)}
              className="h-7 sm:h-8 rounded-full border-primary/30 bg-primary/5 hover:bg-primary/10 text-primary hover:text-primary font-medium text-xs gap-1.5 shadow-sm transition-all hover:scale-[1.02]"
              aria-label={t("Watch how it works (60s)")}
            >
              <div className="w-4 h-4 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
              </div>
              {t("Watch how it works (60s)")}
            </Button>
            <span className="text-xs text-muted-foreground hidden sm:inline">·</span>
            <span className="text-xs text-muted-foreground italic hidden sm:inline">{t("“Before you trust it, check it.”")}</span>
          </div>
        </div>

        {/* Working Detector Component */}
        <div id="detector-tool">
          <HomeDetectorTools key={sample?.text} homepageSample={sample?.text} />
        </div>

        <HeroTrustStrip />

        {/* Preserved Introduction & Badges Section (Moved below detector & results) */}
        <div className="mt-8 pt-8 border-t border-border/50 text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-primary/30 bg-primary/5 text-xs font-semibold text-primary mb-3 uppercase tracking-wide">
            <Languages className="w-3.5 h-3.5" />
            {t("Advanced Multilingual AI Detection")}
          </div>

          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed text-pretty max-w-2xl mx-auto mb-4">
            {t("Detect AI-generated, human-written and mixed content across multiple languages with independent detection modes, sentence-level analysis and explainable results.")}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {BADGES.slice(1).map((b) => (
              <span key={b} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-border/60 bg-muted/30 text-xs font-medium text-muted-foreground">
                {b === 'Dual Detection' && <Shield className="w-3 h-3 text-primary" />}
                {b === 'Sentence Analysis' && <Zap className="w-3 h-3 text-primary" />}
                {b === 'Explainable Results' && <Activity className="w-3 h-3 text-primary" />}
                {t(b)}
              </span>
            ))}
          </div>
        </div>
      </div>

      {isVideoModalOpen && (
        <Suspense fallback={null}>
          <PromoVideoModal
            isOpen={isVideoModalOpen}
            onClose={() => setIsVideoModalOpen(false)}
          />
        </Suspense>
      )}
    </section>
  );
}
