import { useUI } from '@/components/LanguageSelector';
import { lazy, Suspense, useEffect, useState } from 'react';
import { FileText, ImageIcon, Video, ScanFace, ClipboardList, TextSearch, Quote, ShieldAlert, Mic, Activity } from 'lucide-react';
import AITextDetector from '@/pages/detector/AITextDetector';
import { PremiumGate } from '@/pages/detector/DetectorShared';
import { useAuth } from '@/contexts/AuthContext';
import { useEntitlement } from '@/hooks/useEntitlement';

const AIImageDetector = lazy(() => import('@/pages/detector/AIImageDetector'));
const AIVideoDetector = lazy(() => import('@/pages/detector/AIVideoDetector'));
const DeepfakeImageDetector = lazy(() => import('@/pages/detector/DeepfakeImageDetector'));
const DeepfakeVideoDetector = lazy(() => import('@/pages/detector/DeepfakeVideoDetector'));
const AIVoiceDetector = lazy(() => import('@/pages/detector/AIVoiceDetector'));
const PlagiarismDetector = lazy(() => import('@/pages/detector/PlagiarismDetector'));
const HallucinationDetector = lazy(() => import('@/pages/detector/HallucinationDetector'));
const CitationVerifier = lazy(() => import('@/pages/detector/CitationVerifier'));
const WritingMonitor = lazy(() => import('@/pages/detector/WritingMonitor'));
const ReportHistory = lazy(() => import('@/pages/detector/ReportHistory'));

type TabId = 'text' | 'image' | 'video' | 'deepfake-image' | 'deepfake-video' | 'voice' | 'plagiarism' | 'hallucination' | 'citation' | 'monitor' | 'history';

const TABS: { id: TabId; label: string; icon: typeof FileText; badge?: string }[] = [
  { id: 'text', label: 'AI Text Detector', icon: FileText, badge: 'Free' },
  { id: 'image', label: 'AI Image Detector', icon: ImageIcon, badge: 'Free' },
  { id: 'video', label: 'AI Video Detector', icon: Video, badge: 'Free' },
  { id: 'deepfake-image', label: 'Deepfake Image', icon: ScanFace, badge: 'Premium' },
  { id: 'deepfake-video', label: 'Deepfake Video', icon: ScanFace, badge: 'Premium' },
  { id: 'voice', label: 'AI Voice Detector', icon: Mic, badge: 'Premium' },
  { id: 'plagiarism', label: 'Plagiarism Detector', icon: TextSearch },
  { id: 'hallucination', label: 'Hallucination Detector', icon: ShieldAlert },
  { id: 'citation', label: 'Citation Verifier', icon: Quote },
  { id: 'monitor', label: 'Writing Monitor', icon: Activity, badge: 'Premium' },
  { id: 'history', label: 'Report History', icon: ClipboardList },
];

export default function HomeDetectorTools({ homepageSample }: { homepageSample?: string }) {
  const { t } = useUI();
  const [activeTab, handleTabChange] = useState<TabId>('text');
  useEffect(() => {
    if (window.location.hash !== '#detector-input') return;
    const frame = requestAnimationFrame(() => {
      const editor = document.getElementById('detector-input');
      editor?.focus({ preventScroll: true });
      editor?.scrollIntoView({ block: 'center', behavior: 'instant' });
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  const { profile } = useAuth();
  const { summary } = useEntitlement('text_detect_aggressive');
  const hasPremiumAccess = profile?.role === 'admin' || summary?.isPaidActive === true;

  function renderTool() {
    const current = TABS.find(tab => tab.id === activeTab);
    if (current?.badge === 'Premium' && !hasPremiumAccess) {
      return <PremiumGate feature={current.label} />;
    }
    switch (activeTab) {
      case 'image': return <AIImageDetector />;
      case 'video': return <AIVideoDetector />;
      case 'deepfake-image': return <DeepfakeImageDetector />;
      case 'deepfake-video': return <DeepfakeVideoDetector />;
      case 'voice': return <AIVoiceDetector />;
      case 'plagiarism': return <PlagiarismDetector />;
      case 'hallucination': return <HallucinationDetector />;
      case 'citation': return <CitationVerifier />;
      case 'monitor': return <WritingMonitor />;
      case 'history': return <ReportHistory />;
      default: return null;
    }
  }

  return (
    <>
      {/* Tab bar */}
      <div className="border-b border-border mb-3 sm:mb-8 overflow-x-auto">
        <nav className="flex gap-0 min-w-max" aria-label="Detector tools">
          {TABS.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={isActive}
                data-tool-label={tab.label}
                id={tab.id === 'text' ? 'home-text-tab' : undefined}
                onClick={() => handleTabChange(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  isActive
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-navy hover:border-border'
                }`}
              >
                <Icon className="w-4 h-4" />
                {t(tab.label)}
                {tab.badge && (
                  <span className="text-[10px] font-semibold bg-primary/10 text-primary px-1.5 py-0.5 rounded-full leading-none">
                    {t(tab.badge)}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
      {/* Keep the editor mounted so switching tools preserves the draft and results. */}
      <div hidden={activeTab !== 'text'}>
        <AITextDetector homepage homepageSample={homepageSample} />
      </div>
      <Suspense fallback={<p role="status">Loading tool…</p>}>
        {renderTool()}
      </Suspense>
    </>
  );
}
