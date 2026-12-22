import { useEffect, useState } from 'react';
import { Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import DetectorInputLink from './DetectorInputLink';

export default function HomeDetectorShortcut() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const editor = document.getElementById('detector-input');
    if (!editor) return;
    const mobile = window.matchMedia('(max-width: 767px)');
    let observer: IntersectionObserver | undefined;
    function observe() {
      observer?.disconnect();
      setVisible(false);
      if (!mobile.matches || !editor) return;
      const distance = Math.round(window.innerHeight * 0.6);
      observer = new IntersectionObserver(([entry]) => {
        setVisible(!entry.isIntersecting && entry.boundingClientRect.height > 0 &&
          entry.boundingClientRect.bottom <= -distance);
      }, { rootMargin: distance + 'px 0px 0px 0px' });
      observer.observe(editor);
    }
    observe();
    window.addEventListener('resize', observe);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', observe);
    };
  }, []);

  if (!visible) return null;
  return (
    <div className="md:hidden" style={{ height: 'calc(5rem + env(safe-area-inset-bottom))' }}>
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 backdrop-blur pl-4 pr-20 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <Button asChild className="w-full h-12 gap-2 font-semibold px-2 text-sm">
          <DetectorInputLink>
            <Shield className="h-4 w-4" aria-hidden="true" />
            Detect AI Content Free
          </DetectorInputLink>
        </Button>
      </div>
    </div>
  );
}
