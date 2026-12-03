import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/db/supabase';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { loadAccountReports } from '@/lib/accountReportStorage';
import { NextBestActionCard } from '@/components/lifecycle/NextBestActionCard';
import { ActivationChecklistWidget } from '@/components/lifecycle/ActivationChecklistWidget';
import { LifecycleStageBadge } from '@/components/lifecycle/LifecycleStageBadge';
import { useLifecycle } from '@/contexts/LifecycleContext';
import { 
  Bot, Wand2, Search, FileText, LayoutTemplate, Monitor,
  Video, Image as ImageIcon, Mic, Edit3, Chrome, Settings,
  BarChart, Target, Link as LinkIcon, MapPin, SearchCheck,
  CheckCircle2, Circle, ArrowRight, TrendingUp, Users, HelpCircle,
  MessageSquare, Share2, Zap, MonitorPlay, Code
} from 'lucide-react';
import { LiveUsagePanel } from '@/components/common/LiveUsagePanel';
import { useEntitlement } from '@/hooks/useEntitlement';

// Display-only snapshot of public.credit_rate_table, verified 2026-12-03 UTC.
// Direct client reads are denied by RLS. Never use these values to authorize or charge operations.
const DISPLAY_CREDIT_RATES = [
  { name: 'AI Text Detector', link: '/detector', cost: 1, unit: 'per standard check', minPlan: 'Guest', trial: true },
  { name: 'AI Image Detector', link: '/ai-image-detector', cost: 5, unit: 'per standard scan', minPlan: 'Guest', trial: true },
  { name: 'AI Video Detector', link: '/ai-video-detector', cost: 15, unit: 'per balanced scan', minPlan: 'Guest', trial: true },
  { name: 'AI Humanizer', link: '/humanizer', cost: 10, unit: 'per operation', minPlan: 'Free', trial: true },
  { name: 'AI Summarizer', link: '/ai-summarizer', cost: 2, unit: 'per started 1,000 input words', minPlan: 'Free', trial: true },
  { name: 'AI Voice Detector', link: '/detector?tab=voice', cost: 5, unit: 'per analysis', minPlan: 'Free', trial: false },
  { name: 'Deepfake Detector', link: '/detector?tab=deepfake-image', cost: 10, unit: 'per configured detection', minPlan: 'Free', trial: false },
  { name: 'Plagiarism Checker', link: '/plagiarism-checker', cost: 10, unit: 'per check', minPlan: 'Free', trial: false },
  { name: 'Citation Verifier', link: '/citation-verifier', cost: 5, unit: 'per verification', minPlan: 'Free', trial: false },
  { name: 'SEO Assistant', link: '/seo-assistant', cost: 30, unit: 'per analysis', minPlan: 'Pro', trial: false },
  { name: 'AI Checker for Bloggers', link: '/ai-checker-for-bloggers', cost: 30, unit: 'per analysis', minPlan: 'Pro', trial: false },
] as const;

export default function DashboardOverview({ handleNavigate }: { handleNavigate: (section: any) => void }) {
  const { user, profile } = useAuth();
  const { profile: lifecycleProfile } = useLifecycle();
  const navigate = useNavigate();
  const { summary: billingSummary } = useEntitlement('ai_detector');
  
  const [usageStats, setUsageStats] = useState<{
    userId: string;
    detectorChecks: number | null;
    humanizations: number | null;
    seoReports: number | null;
  } | null>(null);
  const stats = usageStats?.userId === user?.id ? usageStats : null;
  const formatCount = (value: number | null | undefined) =>
    value == null ? '—' : value.toLocaleString();
  
  const [activities, setActivities] = useState<any[]>([]);
  const reports = loadAccountReports(user?.id);
  
  useEffect(() => {
    if (!user) return;
    
    // Load Activities
    supabase.from('user_activities')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(5)
      .then(({ data }: { data: any }) => {
        if (data) setActivities(data);
      });
      
  }, [user]);

  useEffect(() => {
    if (!user?.id) return;
    const userId = user.id;
    let active = true;
    let requestId = 0;
    const countCommitted = async (features: string[]) => {
      try {
        const { count, error } = await supabase.from('credit_reservations')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', userId)
          .eq('status', 'committed')
          .in('feature_slug', features);
        return error ? null : count;
      } catch {
        return null;
      }
    };
    const refresh = async () => {
      const currentRequest = ++requestId;
      const [detectorChecks, humanizations, seoReports] = await Promise.all([
        countCommitted(['ai_detector', 'text_detect_balanced', 'text_detect_aggressive']),
        countCommitted(['ai_humanizer', 'humanizer_rewrite']),
        countCommitted(['seo_assistant']),
      ]);
      if (active && currentRequest === requestId) {
        setUsageStats({ userId, detectorChecks, humanizations, seoReports });
      }
    };
    void refresh();
    window.addEventListener('usage-updated', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      active = false;
      window.removeEventListener('usage-updated', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, [user?.id]);

  const displayName = profile?.full_name || user?.email?.split('@')[0] || 'User';
  const firstName = displayName.split(' ')[0];
  const currentPlanId = billingSummary?.isPaidActive ? billingSummary.plan : 'free';
  const isPaid = billingSummary?.isPaidActive === true;
  const isAdmin = profile?.role === 'admin';

  // Calculate checklist progress
  const checksComplete = (stats?.detectorChecks ?? 0) > 0 || activities.some(a => a.tool_used === 'detector');
  const humanizeComplete = (stats?.humanizations ?? 0) > 0 || activities.some(a => a.tool_used === 'humanizer');
  const seoComplete = (stats?.seoReports ?? 0) > 0 || activities.some(a => a.tool_used === 'seo');
  const reportComplete = reports.length > 0;
  const profileComplete = !!profile?.full_name;
  
  const checklist = [
    { id: 'check', label: 'First AI check', done: checksComplete, link: '/detector' },
    { id: 'humanize', label: 'Humanize text', done: humanizeComplete, link: '/humanizer' },
    { id: 'seo', label: 'Use SEO Assistant', done: seoComplete, link: '/seo-assistant' },
    { id: 'report', label: 'Save report', done: reportComplete, link: '/detector' },
    { id: 'profile', label: 'Complete profile', done: profileComplete, onClick: () => handleNavigate('settings') },
  ];
  const completedCount = checklist.filter(c => c.done).length;
  const progressPercent = Math.round((completedCount / checklist.length) * 100);

  return (
    <div className="flex flex-col gap-8 pb-8">
      {/* HERO SECTION */}
      <section className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-card border border-border p-6 rounded-xl shadow-premium">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl md:text-3xl font-bold text-navy">Welcome, {firstName} 👋</h1>
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 uppercase tracking-wider text-xs">
              {currentPlanId} Plan
            </Badge>
          </div>
          <p className="text-muted-foreground text-sm max-w-2xl text-pretty">
            Detect AI content, humanize text, optimize SEO, and grow your business.
          </p>
        </div>
        <div className="flex gap-3 shrink-0">
          <Button variant="outline" onClick={() => handleNavigate('subscription')}>Manage Subscription</Button>
          {!isPaid && <Button className="bg-primary text-primary-foreground" onClick={() => navigate('/pricing')}>Upgrade Plan</Button>}
        </div>
      </section>

      {/* LIVE USAGE & ENTITLEMENTS */}
      <section>
        <LiveUsagePanel
          featureSlug="ai_detector"
          operationCost={1}
          operationCostLabel="1 scan"
        />
      </section>

      {/* LIFECYCLE PROGRESS */}
      <section className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <NextBestActionCard embedded />
          <ActivationChecklistWidget embedded />
        </div>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Account Snapshot</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-xs text-muted-foreground">Stage</p>
              <LifecycleStageBadge stage={lifecycleProfile?.lifecycle_stage} />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Activation</p>
              <Progress value={lifecycleProfile?.activation_score || 0} className="mt-1 h-2" />
              <p className="mt-0.5 text-sm font-medium">{lifecycleProfile?.activation_score || 0}/100</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Health</p>
              <Progress value={lifecycleProfile?.health_score || 0} className="mt-1 h-2" />
              <p className="mt-0.5 text-sm font-medium">{lifecycleProfile?.health_score || 0}/100</p>
            </div>
            <Button variant="outline" className="w-full" asChild>
              <Link to="/dashboard/progress">View Full Progress</Link>
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* CREDIT TRANSPARENCY — display only; tool-level authorization remains authoritative */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Tool credit costs &amp; access</CardTitle>
          <CardDescription>Configured standard rates, verified Dec 3, 2026. Check the tool's current cost and eligibility before starting.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {billingSummary?.isUnlimited && (
            <p className="text-sm text-muted-foreground">Your active Agency Unlimited plan includes eligible interactive website operations without credit deductions, subject to input and processing limits. API access and automated bulk processing are excluded.</p>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Configured standard tool credit rates and trial eligibility</caption>
              <thead className="border-b text-xs text-muted-foreground">
                <tr>
                  <th scope="col" className="px-2 py-2 font-medium">Tool</th>
                  <th scope="col" className="px-2 py-2 font-medium">Base credit cost</th>
                  <th scope="col" className="px-2 py-2 font-medium">Configured minimum</th>
                  <th scope="col" className="px-2 py-2 font-medium">Trial eligible</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {DISPLAY_CREDIT_RATES.map(rate => (
                  <tr key={rate.name}>
                    <td className="px-2 py-2.5"><Link to={rate.link} className="font-medium text-primary hover:underline">{rate.name}</Link></td>
                    <td className="px-2 py-2.5"><span className="font-semibold tabular-nums">{rate.cost}</span> <span className="text-xs text-muted-foreground">{rate.unit}</span></td>
                    <td className="px-2 py-2.5">{rate.minPlan}</td>
                    <td className="px-2 py-2.5">{rate.trial ? 'Yes' : 'No'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="space-y-1 text-xs text-muted-foreground">
            <p>Eligible trial operations use the shared introductory allowance when available; minimum plan alone does not guarantee free access. Registered free checks are one-time, not monthly.</p>
            <p>Advanced modes may have different costs or plan requirements. Voice and Deepfake Image currently open paid-access tabs, even though the configured base rate has a Free minimum. Your actual tool authorization and cost at execution govern.</p>
            <p>These are verified configuration values, not a live price quote. Your live balance is shown above.</p>
          </div>
          <Button variant="outline" size="sm" asChild><Link to="/pricing">Compare plans and credits <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
        </CardContent>
      </Card>

      {/* QUICK ACTIONS */}
      <section>
        <h2 className="text-lg font-bold text-navy mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="hover:border-primary/50 transition-colors cursor-pointer shadow-premium border-border/50 rounded-2xl bg-card" onClick={() => navigate('/detector')}>
            <CardContent className="p-5 flex items-start gap-4">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
                <Search className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-navy">AI Detector</h3>
                <p className="text-xs text-muted-foreground mt-1">Scan text for AI generation</p>
              </div>
            </CardContent>
          </Card>
          
          <Card className="hover:border-primary/50 transition-colors cursor-pointer shadow-premium border-border/50 rounded-2xl bg-card" onClick={() => navigate('/humanizer')}>
            <CardContent className="p-5 flex items-start gap-4">
              <div className="w-10 h-10 bg-success/10 rounded-lg flex items-center justify-center shrink-0">
                <Wand2 className="w-5 h-5 text-success" />
              </div>
              <div>
                <h3 className="font-semibold text-navy">Humanizer</h3>
                <p className="text-xs text-muted-foreground mt-1">Improve clarity, flow and natural phrasing</p>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:border-primary/50 transition-colors cursor-pointer shadow-premium border-border/50 rounded-2xl bg-card" onClick={() => navigate('/seo-assistant')}>
            <CardContent className="p-5 flex items-start gap-4">
              <div className="w-10 h-10 bg-info/10 rounded-lg flex items-center justify-center shrink-0">
                <TrendingUp className="w-5 h-5 text-info" />
              </div>
              <div>
                <h3 className="font-semibold text-navy">SEO Assistant</h3>
                <p className="text-xs text-muted-foreground mt-1">Optimize your content</p>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:border-primary/50 transition-colors cursor-pointer shadow-premium border-border/50 rounded-2xl bg-card" onClick={() => navigate('/plagiarism-checker')}>
            <CardContent className="p-5 flex items-start gap-4">
              <div className="w-10 h-10 bg-warning/10 rounded-lg flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 text-warning" />
              </div>
              <div>
                <h3 className="font-semibold text-navy">Plagiarism Checker</h3>
                <p className="text-xs text-muted-foreground mt-1">Check for originality</p>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:border-primary/50 transition-colors cursor-pointer shadow-premium border-border/50 rounded-2xl bg-card" onClick={() => handleNavigate('content-studio')}>
            <CardContent className="p-5 flex items-start gap-4">
              <div className="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center shrink-0">
                <Edit3 className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold text-navy">Content Studio</h3>
                <p className="text-xs text-muted-foreground mt-1">Draft and create</p>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:border-primary/50 transition-colors cursor-pointer shadow-premium border-border/50 rounded-2xl bg-card" onClick={() => navigate('/api/dashboard')}>
            <CardContent className="p-5 flex items-start gap-4">
              <div className="w-10 h-10 bg-emerald-500/10 rounded-lg flex items-center justify-center shrink-0">
                <Code className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <h3 className="font-semibold text-navy">API Dashboard</h3>
                <p className="text-xs text-muted-foreground mt-1">API keys and usage</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* EXPLORE MORE TOOLS */}
      <section>
        <h2 className="text-lg font-bold text-navy mb-4">Explore More Tools</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { name: 'AI Image Detector', icon: ImageIcon, desc: 'Analyze images for AI-generated content', locked: false, link: '/ai-image-detector' },
            { name: 'AI Video Detector', icon: Video, desc: 'Detect deepfakes and AI video content', locked: false, link: '/ai-video-detector' },
            { name: 'Deepfake Image', icon: ImageIcon, desc: 'Analyze images for AI manipulation', locked: !isPaid && !isAdmin, link: '/detector?tab=deepfake-image' },
            { name: 'AI Voice Detector', icon: Mic, desc: 'Scan audio for synthetic voices', locked: !isPaid && !isAdmin, link: '/detector?tab=voice' },
            { name: 'Writing Monitor', icon: Monitor, desc: 'Real-time writing analysis', locked: !isPaid && !isAdmin, link: '/detector?tab=monitor' },
          ].map((tool, i) => {
            const Icon = tool.icon;
            return (
              <Card key={i} className="flex flex-col h-full">
                <CardHeader className="p-4 pb-2">
                  <div className="flex items-start justify-between">
                    <div className="w-8 h-8 bg-muted rounded-md flex items-center justify-center">
                      <Icon className="w-4 h-4 text-foreground/70" />
                    </div>
                    {tool.locked && <Badge variant="outline" className="text-[10px] uppercase text-muted-foreground">Paid plan</Badge>}
                  </div>
                  <CardTitle className="text-base mt-3">{tool.name}</CardTitle>
                  <CardDescription className="text-xs">{tool.desc}</CardDescription>
                </CardHeader>
                <div className="flex-1" />
                <CardFooter className="p-4 pt-0">
                  {tool.locked ? (
                    <Button variant="outline" className="w-full h-8 text-xs" onClick={() => navigate('/pricing')}>View Plans</Button>
                  ) : (
                    <Button variant="ghost" className="w-full h-8 text-xs text-primary hover:bg-primary/10" onClick={() => navigate(tool.link)}>Launch Tool <ArrowRight className="w-3 h-3 ml-2" /></Button>
                  )}
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </section>

      {/* DASHBOARD 2-COLUMN LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COL: Stats & Activity */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          
          {/* USAGE OVERVIEW */}
          <Card className="shadow-premium border-border/50 rounded-2xl bg-card">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-base font-semibold">Usage Overview</CardTitle>
              <CardDescription>Recorded completed operations for your account. A dash means data is loading or unavailable.</CardDescription>
            </CardHeader>
            <CardContent className="p-4 grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="flex flex-col p-3 bg-muted/50 rounded-lg">
                <span className="text-xs text-muted-foreground mb-1">AI Text Checks</span>
                <span className="text-2xl font-bold text-navy">{formatCount(stats?.detectorChecks)}</span>
              </div>
              <div className="flex flex-col p-3 bg-muted/50 rounded-lg">
                <span className="text-xs text-muted-foreground mb-1">Humanizations</span>
                <span className="text-2xl font-bold text-navy">{formatCount(stats?.humanizations)}</span>
              </div>
              <div className="flex flex-col p-3 bg-muted/50 rounded-lg">
                <span className="text-xs text-muted-foreground mb-1">SEO Assistant Analyses</span>
                <span className="text-2xl font-bold text-navy">{formatCount(stats?.seoReports)}</span>
              </div>
              <div className="flex flex-col p-3 bg-muted/50 rounded-lg">
                <span className="text-xs text-muted-foreground mb-1">Saved Reports</span>
                <span className="text-2xl font-bold text-navy">{reports.length}</span>
              </div>
            </CardContent>
          </Card>

          {/* RECENT ACTIVITY */}
          <Card className="flex-1">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-base font-semibold">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              {activities.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mx-auto mb-3">
                    <Search className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <h3 className="font-semibold text-sm mb-1">No activity yet</h3>
                  <p className="text-xs text-muted-foreground mb-4">Start using our tools to see your history here.</p>
                  <Button size="sm" onClick={() => navigate('/detector')}>Run First AI Detection</Button>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {activities.map((item, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <Zap className="w-3.5 h-3.5 text-primary" />
                      </div>
                      <div className="flex-1 border-b pb-4">
                        <p className="text-sm font-medium capitalize text-navy">{item.tool_used} Tool Used</p>
                        <p className="text-xs text-muted-foreground">Status: {item.status} &bull; {new Date(item.created_at).toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* REFERRAL SYSTEM */}
          <Card className="shadow-premium border-border/50 rounded-2xl bg-card">
            <CardContent className="p-6 flex flex-col md:flex-row items-center gap-6">
              <div className="w-12 h-12 rounded-full bg-success/10 flex items-center justify-center shrink-0">
                <Users className="w-6 h-6 text-success" />
              </div>
              <div className="flex-1 text-center md:text-left">
                <h3 className="font-bold text-navy mb-1">Invite Friends & Earn Rewards</h3>
                <p className="text-sm text-muted-foreground mb-3 text-pretty">Create and share your official referral link, and track qualifying referrals and rewards in your referral dashboard.</p>
                <Button size="sm" variant="secondary" asChild>
                  <Link to="/referrals">Manage &amp; Share Referral Links <ArrowRight className="w-3.5 h-3.5 ml-2" /></Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* RIGHT COL: Checklist, Upgrade, CTAs */}
        <div className="flex flex-col gap-6">
          
          {/* GETTING STARTED CHECKLIST */}
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">Getting Started</CardTitle>
              <div className="flex items-center gap-3 mt-2">
                <Progress value={progressPercent} className="h-2 flex-1" />
                <span className="text-xs font-bold text-primary">{progressPercent}%</span>
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-2 flex flex-col gap-3">
              {checklist.map(item => (
                <div key={item.id} className="flex items-center gap-3">
                  {item.done ? (
                    <CheckCircle2 className="w-5 h-5 text-success shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-muted-foreground shrink-0" />
                  )}
                  {item.link ? (
                    <Link to={item.link} className={`text-sm hover:underline ${item.done ? 'text-muted-foreground line-through' : 'text-navy font-medium'}`}>
                      {item.label}
                    </Link>
                  ) : (
                    <button onClick={item.onClick} className={`text-sm hover:underline text-left ${item.done ? 'text-muted-foreground line-through' : 'text-navy font-medium'}`}>
                      {item.label}
                    </button>
                  )}
                </div>
              ))}
              {progressPercent === 100 && (
                <div className="mt-2 p-3 bg-success/10 text-success rounded-lg text-sm text-center font-medium border border-success/20">
                  🎉 You're all set up!
                </div>
              )}
            </CardContent>
          </Card>

          {/* UPGRADE AREA */}
          {!isPaid && (
            <Card className="border-primary shadow-premium bg-gradient-to-br from-card to-primary/5">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-bold text-primary">Unlock Premium Features</CardTitle>
                <CardDescription>Choose a plan with monthly credits and the features you need.</CardDescription>
              </CardHeader>
              <CardContent className="p-4 pt-2">
                <ul className="space-y-2 mb-4">
                  {['Humanizer with plan credits', 'Advanced detection tools on eligible plans', 'SEO Assistant on eligible plans'].map((b, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-foreground/80">
                      <CheckCircle2 className="w-4 h-4 text-success shrink-0" /> {b}
                    </li>
                  ))}
                </ul>
                <div className="flex flex-col gap-2">
                  <Button className="w-full bg-primary" onClick={() => navigate('/pricing')}>Upgrade to Pro</Button>
                  <Button variant="outline" className="w-full" onClick={() => navigate('/pricing')}>View Business Plan</Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* ENTERPRISE & PRO SOLUTIONS */}
          <Card className="bg-navy text-white overflow-hidden relative">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Zap className="w-24 h-24" />
            </div>
            <CardContent className="p-6 relative z-10">
              <Badge className="bg-card/20 hover:bg-card/30 text-white mb-3 border-none">Enterprise API</Badge>
              <h3 className="font-bold text-lg mb-2">Automate High-Volume Detection</h3>
              <p className="text-white/80 text-sm mb-4 text-pretty">
                Integrate AIDetector.cx directly into your publishing CMS, LMS, or automated workflow with our low-latency REST API.
              </p>
              <Button className="w-full bg-card text-navy hover:bg-card/90" onClick={() => navigate('/api')}>
                Explore Developer API
              </Button>
            </CardContent>
          </Card>

          {/* INTEGRATIONS */}
          <section aria-label="Integrations">
            <h3 className="text-sm font-bold text-navy mb-3">Integrations</h3>
          <div className="grid grid-cols-2 gap-4">
            <Card className="hover:border-primary/50 transition-colors cursor-pointer shadow-premium border-border/50 rounded-2xl bg-card" onClick={() => navigate('/chrome-extension')}>
              <CardContent className="p-4 text-center">
                <Chrome className="w-8 h-8 text-primary mx-auto mb-2" />
                <h4 className="text-sm font-semibold">Chrome Extension</h4>
              </CardContent>
            </Card>
            <Card className="hover:border-primary/50 transition-colors cursor-pointer shadow-premium border-border/50 rounded-2xl bg-card" onClick={() => navigate('/wordpress-plugin')}>
              <CardContent className="p-4 text-center">
                <LayoutTemplate className="w-8 h-8 text-primary mx-auto mb-2" />
                <h4 className="text-sm font-semibold">WordPress Plugin</h4>
              </CardContent>
            </Card>
          </div>
          </section>

          {/* SUPPORT */}
          <Card className="shadow-premium border-border/50 rounded-2xl bg-card">
            <CardContent className="p-4">
              <h4 className="text-sm font-bold text-navy mb-3">Support Center</h4>
              <div className="flex flex-col gap-2">
                <Button variant="ghost" className="justify-start h-8 px-2 text-sm text-muted-foreground hover:text-navy" onClick={() => navigate('/guides')}>
                  <HelpCircle className="w-4 h-4 mr-2" /> Guides & Documentation
                </Button>
                <Button variant="ghost" className="justify-start h-8 px-2 text-sm text-muted-foreground hover:text-navy" onClick={() => navigate('/contact')}>
                  <MessageSquare className="w-4 h-4 mr-2" /> Contact Support
                </Button>
              </div>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}
