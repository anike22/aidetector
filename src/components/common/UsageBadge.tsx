import { useEntitlement } from '@/hooks/useEntitlement';
import { Badge } from '@/components/ui/badge';
import { Loader2, Coins } from 'lucide-react';
import { isTrialEligibleOperation } from '@/lib/entitlements';

export interface UsageBadgeProps {
  featureSlug: string;
  label?: string;
  unit?: string;
  operationCost?: number;
}

export default function UsageBadge({
  featureSlug,
  label = 'Cost',
  unit,
  operationCost = 1,
}: UsageBadgeProps) {
  const { summary, loading } = useEntitlement(featureSlug);

  if (loading) {
    return (
      <Badge variant="outline" className="gap-1.5 font-normal text-xs">
        <Loader2 className="h-3 w-3 animate-spin" />
        Loading...
      </Badge>
    );
  }

  const isPaid = summary?.isPaidActive ?? false;
  const trialEligible = isTrialEligibleOperation(featureSlug);

  if (summary?.isUnlimited && !['api_access', 'bulk_processing'].includes(featureSlug)) {
    return <Badge variant="secondary">Included · Unlimited</Badge>;
  }

  if (trialEligible && !isPaid) return null;
  return (
    <Badge variant="outline" className="gap-1 font-medium text-xs">
      <Coins className="h-3 w-3 text-primary" />
      <span>{operationCost} Credit{operationCost === 1 ? '' : 's'}</span>
      {isPaid && (
        <span className="text-muted-foreground font-normal">
          ({summary?.creditsBalance ?? 0} available)
        </span>
      )}
    </Badge>
  );
}
