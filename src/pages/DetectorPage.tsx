import { useState, useEffect, lazy, Suspense } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import MainLayout from '@/components/layouts/MainLayout';
import PageMeta from '@/components/common/PageMeta';
import {
  FileText,
  ImageIcon,
  Video,
  ScanFace,
  ClipboardList,
  TextSearch,
  Quote,
  ShieldAlert,
  Mic,
  Activity,
} from 'lucide-react';
import { Guide, metadata } from './detector/paper/Guide';
import './detector/paper/paper.css';
import AITextDetector from './detector/PaperTextDetector';
const AIImageDetector = lazy(() => import('./detector/AIImageDetector'));
const AIVideoDetector = lazy(() => import('./detector/AIVideoDetector'));
const DeepfakeImageDetector = lazy(() => import('./detector/DeepfakeImageDetector'));
const DeepfakeVideoDetector = lazy(() => import('./detector/DeepfakeVideoDetector'));
const AIVoiceDetector = lazy(() => import('./detector/AIVoiceDetector'));
const PlagiarismDetector = lazy(() => import('./detector/PlagiarismDetector'));
const HallucinationDetector = lazy(() => import('./detector/HallucinationDetector'));
const CitationVerifier = lazy(() => import('./detector/CitationVerifier'));
const WritingMonitor = lazy(() => import('./detector/WritingMonitor'));
const ReportHistory = lazy(() => import('./detector/ReportHistory'));
import { PremiumGate } from './detector/DetectorShared';
import { useAuth } from '@/contexts/AuthContext';
import { PageLeadCapture } from '@/components/lead-capture/PageLeadCapture';

import { useEntitlement } from '@/hooks/useEntitlement';

type TabId =
  | 'text'
  | 'image'
  | 'video'
  | 'deepfake-image'
  | 'deepfake-video'
  | 'voice'
  | 'plagiarism'
  | 'hallucination'
  | 'citation'
  | 'monitor'
  | 'history';

const TABS: { id: TabId; label: string; icon: any; badge?: string }[] = [
  { id: 'text', label: 'AI Text Detector', icon: FileText },
  { id: 'image', label: 'AI Image Detector', icon: ImageIcon },
  { id: 'video', label: 'AI Video Detector', icon: Video },
  { id: 'deepfake-image', label: 'Deepfake Image', icon: ScanFace, badge: 'Premium' },
  { id: 'deepfake-video', label: 'Deepfake Video', icon: ScanFace, badge: 'Premium' },
  { id: 'voice', label: 'AI Voice Detector', icon: Mic, badge: 'Premium' },
  { id: 'plagiarism', label: 'Plagiarism Detector', icon: TextSearch },
  { id: 'hallucination', label: 'Hallucination Detector', icon: ShieldAlert },
  { id: 'citation', label: 'Citation Verifier', icon: Quote },
  { id: 'monitor', label: 'Writing Monitor', icon: Activity, badge: 'Premium' },
  { id: 'history', label: 'Report History', icon: ClipboardList },
];

export default function DetectorPage({ defaultTab }: { defaultTab?: TabId }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabFromUrl = searchParams.get('tab') as TabId | null;
  const [activeTab, setActiveTab] = useState<TabId>(
    defaultTab || TABS.find((t) => t.id === tabFromUrl)?.id || 'text',
  );

  useEffect(() => {
    if (tabFromUrl && TABS.some((t) => t.id === tabFromUrl)) {
      setActiveTab(tabFromUrl);
    }
  }, [tabFromUrl]);

  const handleTabChange = (tabId: TabId) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId }, { replace: true });
  };
  const { profile } = useAuth();
  const { summary: billingSummary } = useEntitlement('text_detect_aggressive');

  const isAdmin = profile?.role === 'admin';
  const isPaid = billingSummary?.isPaidActive === true;
  const hasPremiumAccess = isPaid || isAdmin;

  return (
    <MainLayout>
      <PageLeadCapture
        context="detector"
        scrollPercent={80}
        timeSeconds={90}
        showSticky={false}
        stickyLabel="Save Scan History"
        stickySubLabel="Free account — no credit card"
        disableExitIntent={false}
      />
      <PageMeta {...metadata} />
      <div className="paper">
        <div className="paperWrap">
          <nav aria-label="Breadcrumb" className="paperPath">
            <Link to="/">Home</Link> / AI Paper Checker
          </nav>
          <header className="paperHero">
            <h1>Free AI Paper Checker &amp; AI Analyzer for Documents and PDFs</h1>
            <p>
              Check essays, assignments, research papers and documents for AI-generated writing. Analyze
              individual sentences, compare detection modes and review a detailed AI detection report. Try{' '}
              <Link className="font-semibold text-primary underline underline-offset-4" to="/#detector-input">AI Detector</Link> with multilingual and sentence-level analysis.
            </p>
          </header>
          <section id="detector-tool" aria-label="Document tools">
            <div className="paperBar">
              <label>
                Tool{' '}
                <select
                  aria-label="Tool"
                  value={activeTab}
                  onChange={(e) => handleTabChange(e.target.value as TabId)}
                >
                  {TABS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                      {t.badge ? ' · Premium' : ''}
                    </option>
                  ))}
                </select>
              </label>
              <button onClick={() => handleTabChange(activeTab === 'history' ? 'text' : 'history')}>
                <ClipboardList size={16} />
                {activeTab === 'history' ? 'Paper checker' : 'Report history'}
              </button>
            </div>
            <Suspense fallback={<p role="status">Opening tool…</p>}>
              {(() => {
                const currentTabConfig = TABS.find((t) => t.id === activeTab);
                if (currentTabConfig?.badge === 'Premium' && !hasPremiumAccess) {
                  return <PremiumGate feature={currentTabConfig.label} />;
                }
                switch (activeTab) {
                  case 'text':
                    return <AITextDetector />;
                  case 'image':
                    return <AIImageDetector />;
                  case 'video':
                    return <AIVideoDetector />;
                  case 'deepfake-image':
                    return <DeepfakeImageDetector />;
                  case 'deepfake-video':
                    return <DeepfakeVideoDetector />;
                  case 'voice':
                    return <AIVoiceDetector />;
                  case 'plagiarism':
                    return <PlagiarismDetector />;
                  case 'hallucination':
                    return <HallucinationDetector />;
                  case 'citation':
                    return <CitationVerifier />;
                  case 'monitor':
                    return <WritingMonitor />;
                  case 'history':
                    return <ReportHistory />;
                  default:
                    return <AITextDetector />;
                }
              })()}
            </Suspense>
          </section>
          <Guide />
        </div>
      </div>
    </MainLayout>
  );
}
