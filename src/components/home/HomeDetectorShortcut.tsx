import { useUI } from '@/components/LanguageSelector';
import { useEffect, useState } from 'react';
import { Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import DetectorInputLink from './DetectorInputLink';

export default function HomeDetectorShortcut() {
  const { t } = useUI();
  const [visible, setVisible] = useState(false);

  const [tool, setTool] = useState('AI Text Detector');

  useEffect(() => {
    const editor = document.getElementById('detector-input');
    const tabs = document.querySelector<HTMLElement>('#detector-tool nav[aria-label="Detector tools"]');
    if (!editor || !tabs) return;
    const mobile = window.matchMedia('(max-width: 767px)');
    let observer: IntersectionObserver | undefined;
    function observe() {
      observer?.disconnect();
      setVisible(false);
      if (!mobile.matches || !editor || !tabs) return;
      const selected = tabs.querySelector<HTMLButtonElement>('button[aria-pressed="true"]');
      if (!selected) return;
      const textMode = selected.id === 'home-text-tab';
      setTool(selected.dataset.toolLabel || 'AI Text Detector');
      const distance = Math.round(window.innerHeight * (textMode ? 0.6 : 1));
      observer = new IntersectionObserver(([entry]) => {
        setVisible(!entry.isIntersecting && entry.boundingClientRect.height > 0 &&
          entry.boundingClientRect.bottom <= -distance);
      }, { rootMargin: distance + 'px 0px 0px 0px' });
      observer.observe(textMode ? editor : tabs);
    }
    const changes = new MutationObserver(observe);
    changes.observe(tabs, { attributes: true, subtree: true, attributeFilter: ['aria-pressed'] });
    observe();
    window.addEventListener('resize', observe);
    return () => {
      observer?.disconnect();
      changes.disconnect();
      window.removeEventListener('resize', observe);
    };
  }, []);

  if (!visible) return null;
  const textMode = tool === 'AI Text Detector';
  function returnToTool() {
    const selected = document.querySelector<HTMLButtonElement>('#detector-tool nav button[aria-pressed="true"]');
    selected?.focus({ preventScroll: true });
    selected?.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
  }
  return (
    <div className="md:hidden" style={{ height: 'calc(5rem + env(safe-area-inset-bottom))' }}>
      <div className={textMode ? "fixed left-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 max-w-[calc(100%_-_6rem)]" : "fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 backdrop-blur pl-4 pr-20 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]"}>
        {textMode ? (
        <Button asChild className="w-fit max-w-full min-h-11 h-auto gap-1.5 font-semibold px-3 py-2 text-sm whitespace-normal shadow-md">
          <DetectorInputLink>
            <Shield className="h-4 w-4" aria-hidden="true" />
            {t("Try AI Detector Free")}
          </DetectorInputLink>
        </Button>
        ) : (
          <Button type="button" onClick={returnToTool}
            className="w-full min-h-12 h-auto gap-2 font-semibold px-2 text-sm whitespace-normal">
            <Shield className="h-4 w-4 shrink-0" aria-hidden="true" />
            {tool === 'AI Image Detector' ? t('Detect AI Images Free') :
              tool === 'AI Video Detector' ? t('Detect AI Videos Free') : t('Back to') + ' ' + t(tool)}
          </Button>
        )}
      </div>
    </div>
  );
}
