import { ArrowRight, Globe } from 'lucide-react';

export default function MultilingualDetectorLink() {
  return (
    <div className="mt-5 flex justify-center">
      <a
        href="/#detector-input"
        className="inline-flex min-h-12 max-w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-center text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:px-6 sm:text-base"
      >
        <Globe className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span>Detect AI in Multilingual AI Detector</span>
        <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
      </a>
    </div>
  );
}
