import { BotMessageSquare, ArrowRight, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import DetectorInputLink from './DetectorInputLink';

export default function ChatGPTSection() {
  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col items-center text-center mb-10">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 text-primary mb-5">
            <BotMessageSquare className="w-6 h-6" />
          </div>
          <h2 className="text-2xl md:text-4xl font-extrabold tracking-tight text-foreground mb-5 text-balance">
            Can This AI Detector Detect ChatGPT?
          </h2>
        </div>

        <figure className="mb-8 overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm">
          <img
            src="/brand/aidetector-detection-results.webp"
            alt="AI Detector results showing Balanced Detector and High-Sensitivity Analysis for ChatGPT, Gemini, and Claude"
            width="1200"
            height="963"
            loading="lazy"
            decoding="async"
            className="block h-auto w-full"
          />
        </figure>
        <div className="space-y-5 text-base md:text-lg text-muted-foreground leading-relaxed text-pretty">
          <p>
            Yes. AIDetector.cx looks for patterns common in writing from ChatGPT, Claude and Gemini,
            including sentence structure, word choice and consistency of style.
          </p>
          <p>
            The score cannot identify which model wrote a passage. Polished human writing can
            resemble AI output, and editing can obscure patterns in generated text.
          </p>
        </div>

        <div className="mt-8 flex items-start gap-3 p-4 rounded-xl border border-border/60 bg-muted/30 text-sm text-muted-foreground">
          <Info className="w-5 h-5 shrink-0 mt-0.5 text-primary" />
          <p>
            <strong className="text-foreground">Important:</strong> AI detection results should not be used
            as the sole evidence in academic, employment, or disciplinary decisions. Always combine detection
            results with human judgment, writing history, and other available context.
          </p>
        </div>

        <div className="mt-8 text-center">
          <Button asChild>
            <DetectorInputLink>
              Analyze Text Now <ArrowRight className="w-4 h-4 ml-2" />
            </DetectorInputLink>
          </Button>
        </div>
      </div>
    </section>
  );
}
