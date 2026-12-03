import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/db/supabase';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { dashboardAction, type DashboardBalance } from '@/lib/dashboardPresentation';
import { Search, Wand2, FileText, Image as ImageIcon, Video, TrendingUp, Mic, Monitor, ShieldCheck, LayoutTemplate, Chrome, ArrowRight, RefreshCw, ChevronDown, HelpCircle, Code, Clock, CheckCircle2, Coins } from 'lucide-react';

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


const PRIMARY_TOOLS = [
  { name: 'AI Text Detector', link: '/detector', icon: Search, desc: 'Identify patterns associated with AI-generated text.', flag: 'detector' },
  { name: 'AI Humanizer', link: '/humanizer', icon: Wand2, desc: 'Improve clarity, flow and natural phrasing.', flag: 'humanizer' },
  { name: 'Plagiarism Checker', link: '/plagiarism-checker', icon: FileText, desc: 'Check for potential content overlap.', flag: 'plagiarism-checker' },
  { name: 'AI Image Detector', link: '/ai-image-detector', icon: ImageIcon, desc: 'Analyze images for signs of AI generation.', flag: 'ai-image-detector' },
  { name: 'AI Video Detector', link: '/ai-video-detector', icon: Video, desc: 'Analyze video for synthetic content patterns.', flag: 'ai-video-detector' },
  { name: 'SEO Assistant', link: '/seo-assistant', icon: TrendingUp, desc: 'Optimize content and evaluate search readiness.', flag: 'seo-assistant' },
];
const MORE_TOOLS = [
  { name: 'AI Summarizer', link: '/ai-summarizer', icon: FileText, desc: 'Condense long text into key points.', flag: 'ai-summarizer' },
  { name: 'Citation Verifier', link: '/citation-verifier', icon: ShieldCheck, desc: 'Evaluate references and citations.', flag: 'citation-verifier' },
  { name: 'Deepfake Detector', link: '/detector?tab=deepfake-image', icon: ImageIcon, desc: 'Inspect image manipulation indicators.', flag: 'detector' },
  { name: 'AI Voice Detector', link: '/detector?tab=voice', icon: Mic, desc: 'Inspect audio for synthetic voice patterns.', flag: 'detector' },
  { name: 'Writing Monitor', link: '/detector?tab=monitor', icon: Monitor, desc: 'Review writing activity and analysis.', flag: 'detector' },
  { name: 'AI Checker for Bloggers', link: '/ai-checker-for-bloggers', icon: TrendingUp, desc: 'Review content for publishing and SEO.', flag: 'ai-checker-for-bloggers' },
  { name: 'AEO Optimizer', link: '/aeo-optimizer', icon: Search, desc: 'Check content readiness for answer engines.', flag: 'aeo-optimizer' },
];
const OPERATION_NAMES: Record<string,string> = {
  ai_detector: 'AI Text Detector', text_detect_balanced: 'AI Text Detector (Balanced)', text_detect_aggressive: 'AI Text Detector (Aggressive)',
  ai_humanizer: 'AI Humanizer', humanizer_rewrite: 'AI Humanizer', seo_assistant: 'SEO Assistant',
  ai_image_detector: 'AI Image Detector', image_detect_standard: 'AI Image Detector', image_detect_advanced: 'Advanced image analysis',
  ai_video_detector: 'AI Video Detector', video_detect_balanced: 'AI Video Detector', video_detect_forensic: 'Forensic video analysis', video_detect_high_sensitivity: 'Advanced video analysis',
  plagiarism_check: 'Plagiarism Checker', plagiarism_checker: 'Plagiarism Checker', citation_verify: 'Citation Verifier', hallucination_check: 'Hallucination Verifier',
  ai_summarizer: 'AI Summarizer', deepfake_detector: 'Deepfake Detector', voice_analysis: 'AI Voice Detector', ai_checker_for_bloggers: 'AI Checker for Bloggers',
  verified_authorship_register: 'Verified Authorship', generate_article: 'Article generation',
};
type Tool = typeof PRIMARY_TOOLS[number];
type Activity = { id: string; feature_slug: string; finalized_at: string | null; created_at: string };
type Usage = { detectorChecks: number | null; humanizations: number | null; seoReports: number | null };
const countText = (n: number | null | undefined) => n == null ? '—' : n.toLocaleString();
const dateText = (date: string | null | undefined) => date && Number.isFinite(Date.parse(date)) ? new Date(date).toLocaleDateString() : 'Not available';
const planLabel = (plan: string) => ({ free: 'Free', guest: 'Guest', pro: 'Pro', pro_plus: 'Pro Plus', 'pro+': 'Pro Plus', business: 'Business', enterprise: 'Enterprise', agency_unlimited: 'Agency Unlimited' }[plan] || plan.replace(/_/g, ' '));

function ToolCard({tool}: {tool: Tool}) {
  const rate = DISPLAY_CREDIT_RATES.find(r => r.link === tool.link);
  const Icon = tool.icon;
  return <Link to={tool.link} className="group block rounded-xl border border-border bg-card p-4 sm:p-5 hover:border-primary/60 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-all min-w-0">
    <div className="flex items-start justify-between gap-2"><div className="rounded-lg bg-primary/10 p-2.5 text-primary"><Icon className="h-5 w-5" aria-hidden="true" /></div><ArrowRight className="h-4 w-4 mt-2 text-muted-foreground group-hover:text-primary shrink-0" aria-hidden="true"/></div>
    <h3 className="font-semibold mt-3 text-foreground">{tool.name}</h3><p className="text-xs sm:text-sm text-muted-foreground mt-1">{tool.desc}</p>
    <p className="text-xs text-muted-foreground border-t border-border mt-4 pt-3">{rate ? <><span className="font-medium text-foreground">{rate.cost} {rate.cost === 1 ? 'credit' : 'credits'}</span> {rate.unit}{rate.minPlan === 'Pro' ? ' · Pro or higher' : ''}{rate.trial ? ' · Trial eligible' : ''}</> : 'View tool access & cost'}</p>
  </Link>;
}

export default function DashboardOverview({ handleNavigate, disabledFeatures = [] }: { handleNavigate: (section: 'subscription' | 'reports' | 'team-credits' | 'api-keys') => void; disabledFeatures?: string[] }) {
  const {user, profile} = useAuth();
  const navigate = useNavigate();
  const [balance, setBalance] = useState<DashboardBalance | null>(null);
  const [balanceLoading, setBalanceLoading] = useState(true);
  const [usage, setUsage] = useState<Usage | null>(null);
  const [recent, setRecent] = useState<Activity[] | null>(null);
  const [recentError, setRecentError] = useState(false);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    if (!user?.id) return;
    const userId = user.id;
    let active = true, request = 0;
    const readCount = async (slugs: string[]) => {
      try {
        const {count,error} = await supabase.from('credit_reservations').select('id',{count:'exact',head:true}).eq('user_id',userId).eq('status','committed').in('feature_slug',slugs);
        return error ? null : count;
      } catch { return null; }
    };
    const refresh = async () => {
      const id = ++request;
      setBalanceLoading(true);
      const readBalance = async () => {
        try {
          const { data,error } = await supabase.rpc('get_user_entitlement_summary', {p_user_id:userId,p_guest_id:null,p_timezone:Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'});
          const row = Array.isArray(data) ? data[0] : null;
          if (error || !row || typeof row.plan !== 'string' || typeof row.is_paid_active !== 'boolean' || ![row.credits_balance,row.trial_checks_remaining,row.trial_checks_total,row.monthly_credit_allocation].every(n => typeof n === 'number' && Number.isFinite(n))) return null;
          return row as DashboardBalance;
        } catch { return null; }
      };
      const readRecent = async () => {
        try {
          const {data,error} = await supabase.from('credit_reservations').select('id,feature_slug,finalized_at,created_at').eq('user_id',userId).eq('status','committed').order('finalized_at',{ascending:false,nullsFirst:false}).limit(5);
          return error ? null : (data || []) as Activity[];
        } catch { return null; }
      };
      const [b,detectorChecks,humanizations,seoReports,activity] = await Promise.all([readBalance(),readCount(['ai_detector','text_detect_balanced','text_detect_aggressive']),readCount(['ai_humanizer','humanizer_rewrite']),readCount(['seo_assistant']),readRecent()]);
      if (!active || id !== request) return;
      setBalance(b); setBalanceLoading(false); setUsage({detectorChecks,humanizations,seoReports}); setRecent(activity); setRecentError(activity === null);
    };
    const visibility = () => { if(document.visibilityState === 'visible') void refresh(); };
    void refresh();
    window.addEventListener('focus',refresh);window.addEventListener('usage-updated',refresh);window.addEventListener('subscription-updated',refresh);document.addEventListener('visibilitychange',visibility);
    return () => {active=false;window.removeEventListener('focus',refresh);window.removeEventListener('usage-updated',refresh);window.removeEventListener('subscription-updated',refresh);document.removeEventListener('visibilitychange',visibility);};
  },[user?.id,revision]);
  const action = dashboardAction(balance,usage?.detectorChecks ?? null);
  const unlimited = balance?.is_paid_active && balance.plan === 'agency_unlimited';
  const paid = balance?.is_paid_active === true;
  const available = paid ? balance?.credits_balance : balance?.trial_checks_remaining;
  const total = paid ? balance?.monthly_credit_allocation : balance?.trial_checks_total;
  const fraction = available != null && total != null && total > 0 ? Math.max(0,Math.min(100,100*available/total)) : null;
  const primaryClick = () => { if(action.target === 'detector') navigate('/detector'); else if(action.target === 'pricing') navigate('/pricing'); else handleNavigate(action.target); };
  const visible = (tool: Tool) => !disabledFeatures.includes(tool.flag);
  return <div className="max-w-7xl mx-auto flex flex-col gap-6 sm:gap-8 pb-10 min-w-0">
    <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div><p className="text-sm text-muted-foreground">Welcome{profile?.full_name ? ', ' + profile.full_name.split(' ')[0] : ''}</p><h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-navy mt-1">Your content intelligence workspace</h1><p className="text-sm text-muted-foreground mt-2">Detect, verify and improve your content with confidence.</p></div>
      <Button variant="outline" onClick={() => handleNavigate('subscription')} className="self-start sm:self-center">Manage subscription</Button>
    </header>
    <section aria-label="Your plan and next action" className="grid gap-4 xl:grid-cols-5">
      <Card className="xl:col-span-3 border-primary/20 bg-gradient-to-br from-card to-primary/5">
        <CardContent className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2 font-medium text-sm"><Coins className="h-4 w-4 text-primary" aria-hidden="true"/>Your current plan {balance && <Badge variant="outline">{planLabel(balance.plan)}</Badge>}</div><Button size="sm" variant="ghost" onClick={()=>setRevision(n=>n+1)} disabled={balanceLoading} aria-label="Refresh balance"><RefreshCw className={'h-4 w-4 '+(balanceLoading?'animate-spin':'')}/></Button></div>
          {balanceLoading && !balance ? <p role="status" className="text-sm">Loading your account balance…</p> : !balance ? <p role="alert" className="text-sm text-muted-foreground">Balance unavailable. Refresh to try again; no usage amount has been assumed.</p> : <>
            <p className="text-2xl sm:text-3xl font-bold tabular-nums text-navy">{unlimited ? 'Unlimited eligible website use' : paid ? countText(balance.credits_balance)+' credits available' : countText(balance.trial_checks_remaining)+' of '+countText(balance.trial_checks_total)+' checks remaining'}</p>
            {!unlimited && fraction !== null && <Progress value={fraction} className="h-2" aria-label="Remaining allowance" />}
            <p className="text-sm text-muted-foreground">{unlimited ? 'Subject to normal input and processing limits.' : paid ? 'Shared credit balance, including any available top-up credits.' : 'One-time introductory allowance across eligible tools. Does not reset monthly.'}</p>
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">{balance.plan_end_date && <span>Access ends: {dateText(balance.plan_end_date)}</span>}{paid && !unlimited && balance.credits_refill_date && <span>Next credit refill: {dateText(balance.credits_refill_date)}</span>}</div>
          </>}
          <Button asChild variant="link" className="p-0 h-auto text-sm"><Link to="/pricing">Compare plans and credits <ArrowRight className="ml-1 h-3.5 w-3.5"/></Link></Button>
        </CardContent>
      </Card>
      <Card className="xl:col-span-2 flex flex-col">
        <CardContent className="p-5 sm:p-6 flex flex-col h-full gap-3">
          <div className="text-xs font-semibold tracking-wide uppercase text-muted-foreground">Recommended next step</div>
          <h2 className="text-xl font-semibold text-navy">{action.label}</h2><p className="text-sm text-muted-foreground flex-1">{action.detail}</p>
          <Button onClick={primaryClick} className="w-full sm:w-auto self-start">{action.label}<ArrowRight className="h-4 w-4 ml-2"/></Button>
        </CardContent>
      </Card>
    </section>
    <section aria-labelledby="tool-heading"><div className="flex flex-wrap items-end justify-between gap-2 mb-4"><div><h2 id="tool-heading" className="text-lg sm:text-xl font-semibold text-navy">Start your next analysis</h2><p className="text-sm text-muted-foreground mt-1">Choose a tool. Standard configured credit rates are shown below each card.</p></div></div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">{PRIMARY_TOOLS.filter(visible).map(tool=><ToolCard key={tool.link} tool={tool}/>)}</div>
      <details className="group mt-4 rounded-xl border border-border bg-card"><summary className="cursor-pointer list-none flex items-center justify-between gap-3 px-4 py-3 font-medium focus-visible:ring-2 focus-visible:ring-primary">Explore more tools <ChevronDown className="h-4 w-4 group-open:rotate-180" aria-hidden="true"/></summary><div className="p-3 pt-0 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">{MORE_TOOLS.filter(visible).map(tool=><ToolCard key={tool.link} tool={tool}/>)}</div></details>
      <details className="group mt-3 rounded-xl border border-border bg-card"><summary className="cursor-pointer list-none flex items-center justify-between px-4 py-3 font-medium focus-visible:ring-2 focus-visible:ring-primary">View all credit costs and access rules <ChevronDown className="h-4 w-4 group-open:rotate-180" aria-hidden="true"/></summary>
        <div className="p-4 pt-1 space-y-3"><p className="text-xs text-muted-foreground">Configured standard rates verified Dec 3, 2026. The tool's current authorization and cost at execution govern. This is a configuration snapshot, not a live price quote.</p>
          <div className="overflow-x-auto"><table className="w-full text-sm text-left"><caption className="sr-only">Configured credit rates and trial eligibility</caption><thead><tr className="border-b text-xs text-muted-foreground"><th scope="col" className="p-2">Tool</th><th scope="col" className="p-2">Base credits</th><th scope="col" className="p-2">Configured minimum</th><th scope="col" className="p-2">Trial eligible</th></tr></thead><tbody className="divide-y divide-border">{DISPLAY_CREDIT_RATES.map(r=><tr key={r.link}><td className="p-2"><Link className="text-primary hover:underline" to={r.link}>{r.name}</Link></td><td className="p-2">{r.cost} <span className="text-xs text-muted-foreground">{r.unit}</span></td><td className="p-2">{r.minPlan}</td><td className="p-2">{r.trial?'Yes':'No'}</td></tr>)}</tbody></table></div>
          <p className="text-xs text-muted-foreground">Minimum plan alone does not guarantee free access. Advanced modes may have different costs or requirements. Voice and Deepfake Image open paid-access tabs even though their configured base minimum is Free. Eligible trial operations use the shared allowance when available.</p>{unlimited && <p className="text-xs text-muted-foreground">Your Agency Unlimited plan includes eligible interactive website operations without credit deductions; API and automated bulk processing are excluded.</p>}
        </div></details>
    </section>
    <section className="grid gap-4 xl:grid-cols-3" aria-label="Account activity">
      <Card className="xl:col-span-2"><CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-3"><div><CardTitle className="text-base">Recent analyses</CardTitle><CardDescription>Recorded completed operations for your account, not saved result files.</CardDescription></div><Button size="sm" variant="outline" onClick={()=>handleNavigate('reports')}>Saved reports</Button></CardHeader>
        <CardContent>{recentError ? <p className="text-sm text-muted-foreground">Activity unavailable. <button className="underline" onClick={()=>setRevision(n=>n+1)}>Retry</button></p> : recent === null ? <p role="status" className="text-sm text-muted-foreground">Loading activity…</p> : recent.length === 0 ? <div className="text-center py-8"><Clock className="mx-auto h-8 w-8 text-muted-foreground mb-3"/><p className="font-medium">No recorded analyses yet</p><p className="text-sm text-muted-foreground mt-1">Completed operations will appear here.</p><Button asChild variant="outline" className="mt-3"><Link to="/detector">Analyze text</Link></Button></div> : <div className="divide-y divide-border">{recent.map(a=><div key={a.id} className="flex items-center justify-between gap-3 py-3"><div className="flex items-center gap-3 min-w-0"><CheckCircle2 className="h-4 w-4 text-success shrink-0"/><span className="text-sm font-medium break-words">{OPERATION_NAMES[a.feature_slug] || 'Other completed operation'}</span></div><span className="text-xs text-muted-foreground shrink-0">{dateText(a.finalized_at || a.created_at)}</span></div>)}</div>}</CardContent>
      </Card>
      <Card><CardHeader className="pb-3"><CardTitle className="text-base">Your usage</CardTitle><CardDescription>Recorded completed operations</CardDescription></CardHeader><CardContent className="space-y-4">{[['AI text checks',usage?.detectorChecks],['Humanizations',usage?.humanizations],['SEO Assistant analyses',usage?.seoReports]].map(([label,n])=><div key={String(label)} className="flex items-center justify-between gap-3"><span className="text-sm text-muted-foreground">{label}</span><span className="text-xl font-semibold tabular-nums">{countText(n as number | null | undefined)}</span></div>)}<p className="text-xs text-muted-foreground">A dash means loading or unavailable.</p></CardContent></Card>
    </section>
    {!paid && balance && <Card className="border-border bg-card"><CardContent className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"><div><h2 className="font-semibold text-lg">Unlock more analysis capacity</h2><p className="text-sm text-muted-foreground mt-1">Compare monthly credit allocations, advanced detection modes and SEO Assistant access on eligible plans.</p></div><Button asChild variant="outline" className="shrink-0"><Link to="/pricing">Compare plans</Link></Button></CardContent></Card>}
    <section aria-labelledby="integrations-heading"><h2 id="integrations-heading" className="text-lg font-semibold text-navy mb-3">Extend your workspace</h2><div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">{[{name:'Chrome Extension',link:'/chrome-extension',icon:Chrome,desc:'Analyze content while browsing.'},{name:'WordPress Plugin',link:'/wordpress-plugin',icon:LayoutTemplate,desc:'Integrate with your publishing workflow.'},{name:'REST API',link:'/api',icon:Code,desc:'Programmatic access on eligible Business and Enterprise plans.'}].map(item=><Link key={item.link} to={item.link} className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 hover:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary"><item.icon className="h-5 w-5 shrink-0 text-primary mt-1"/><div><h3 className="font-semibold text-sm">{item.name}</h3><p className="text-xs text-muted-foreground mt-1">{item.desc}</p></div></Link>)}</div></section>
    <Card><CardContent className="p-5"><div className="flex gap-3 items-start"><ShieldCheck className="h-6 w-6 text-primary shrink-0"/><div><h2 className="font-semibold text-navy">Transparency and privacy</h2><p className="text-sm text-muted-foreground mt-1">AI detection results are probabilistic, not proof of authorship. Review supporting signals and use human judgment.</p><div className="flex flex-wrap gap-x-4 gap-y-2 mt-3 text-sm text-primary">{[{name:'Detection methodology',link:'/research/dual-engine-detection-methodology'},{name:'Privacy controls',link:'/account/privacy'},{name:'Privacy policy',link:'/privacy'},{name:'Guides & documentation',link:'/guides'},{name:'Contact support',link:'/contact'},{name:'Referral program',link:'/referrals'}].map(x=><Link key={x.link} to={x.link} className="hover:underline focus-visible:underline">{x.name}</Link>)}</div></div></div></CardContent></Card>
  </div>;
}
