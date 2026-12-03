// Display-only decisions; authorization and charging remain in the tool/backend.
export type DashboardBalance = {
  plan: string; status: string; is_paid_active: boolean; credits_balance: number;
  trial_checks_remaining: number; trial_checks_total: number; monthly_credit_allocation: number;
  credits_refill_date: string | null; plan_end_date: string | null; warning_level: string;
};

export type DashboardAction = {
  label: string; detail: string; target: 'detector' | 'pricing' | 'subscription' | 'team-credits' | 'api-keys';
};

export function dashboardAction(balance: DashboardBalance | null, checks: number | null, now = Date.now()): DashboardAction {
  if (!balance) return { label: 'Start an analysis', detail: 'Check your content with the AI Text Detector. Tool access is verified before execution.', target: 'detector' };
  const plan = balance.plan.toLowerCase();
  if (!balance.is_paid_active && !['free', 'guest'].includes(plan)) return { label: 'Renew your plan', detail: 'Your paid access is not active. Review renewal options to continue using paid features.', target: 'pricing' };
  if (!balance.is_paid_active) {
    if (balance.trial_checks_remaining <= 0) return { label: 'Compare paid plans', detail: 'Your introductory checks have been used. Choose a plan with the analysis capacity you need.', target: 'pricing' };
    return { label: checks === 0 ? 'Start your first analysis' : 'Analyze text', detail: 'Use an available introductory check on eligible tools.', target: 'detector' };
  }
  const end = balance.plan_end_date ? Date.parse(balance.plan_end_date) : NaN;
  if (Number.isFinite(end) && end > now && end - now <= 7 * 86400000) return { label: 'Review renewal options', detail: 'Your current access period ends within seven days. Review your plan before renewing.', target: 'subscription' };
  if (plan === 'agency_unlimited') return { label: 'Manage your team', detail: 'Manage your agency workspace and seats. Eligible interactive website operations are included; API and automated bulk processing are excluded.', target: 'team-credits' };
  if (balance.credits_balance <= 0 || ['warning_95','warning_80','exhausted'].includes(balance.warning_level) || (balance.monthly_credit_allocation > 0 && balance.credits_balance <= balance.monthly_credit_allocation * 0.2)) return { label: 'Manage credits', detail: 'Your available credits are low. Review your balance and available top-up or renewal options.', target: 'subscription' };
  if (['business','enterprise'].includes(plan)) return { label: 'Manage API access', detail: 'Use your eligible plan to manage integrations and API keys.', target: 'api-keys' };
  return { label: 'Start a new analysis', detail: 'Use your available credits to analyze content or explore advanced tools included in your plan.', target: 'detector' };
}
