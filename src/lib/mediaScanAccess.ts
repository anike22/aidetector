import type { ReservationResponse } from './entitlementsApi';

export type MediaScanDenial = { action: 'sign_in' | 'plans' | 'upgrade' | 'error'; message: string };

export function getMediaScanDenial(
  reservation: ReservationResponse,
  isGuest: boolean,
  isStandard: boolean,
): MediaScanDenial {
  const code = reservation.errorCode;
  const reason = reservation.reason;
  if (isGuest && ['MISSING_GUEST_ID', 'REGISTER_REQUIRED', 'GUEST_SESSION_RATE_LIMITED'].includes(code || '')) {
    return { action: 'sign_in', message: reason || 'Please sign in to verify your session and continue.' };
  }
  if (code === 'TRIAL_EXHAUSTED' || (isStandard && reservation.plan === 'free' && reservation.trialChecksRemaining === 0 && code === 'UPGRADE_REQUIRED')) {
    return isGuest
      ? { action: 'sign_in', message: 'You’ve used all your free guest checks for this 24-hour period. Sign in to continue.' }
      : { action: 'plans', message: 'You’ve used all your free checks. Choose a plan to continue.' };
  }
  if (code === 'INSUFFICIENT_CREDITS' || code === 'CREDITS_EXHAUSTED' || code === 'DAILY_LIMIT_REACHED' || code === 'SUBSCRIPTION_EXPIRED') {
    return { action: 'plans', message: reason || 'Your available credits or subscription have ended. View plans to continue.' };
  }
  if (code === 'PAID_ONLY_FEATURE' || code === 'UPGRADE_REQUIRED') {
    if (!isStandard || (reservation.plan && !['guest', 'free'].includes(reservation.plan))) {
      return { action: 'upgrade', message: reason || 'This analysis mode requires an eligible paid plan.' };
    }
    return { action: 'error', message: 'Free scan access could not be verified. Please retry. Standard image and balanced video scans do not require Pro.' };
  }
  return { action: 'error', message: reason || 'Unable to verify scan access. Please retry.' };
}
