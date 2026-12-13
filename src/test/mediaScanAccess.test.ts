import { describe, expect, it } from 'vitest';
import { getMediaScanDenial } from '@/lib/mediaScanAccess';
const deny = (errorCode: string, extra = {}) => ({ allowed: false, success: false, errorCode, ...extra });
describe('media access errors', () => {
  it('never upsells an invalid guest session', () => {
    expect(getMediaScanDenial(deny('MISSING_GUEST_ID'), true, true).action).toBe('sign_in');
  });
  it('does not turn a standard scan billing error into a Pro gate', () => {
    expect(getMediaScanDenial(deny('PAID_ONLY_FEATURE'), true, true).action).toBe('error');
    expect(getMediaScanDenial(deny('UPGRADE_REQUIRED', { plan: 'free', trialChecksRemaining: 3 }), false, true).action).toBe('error');
    expect(getMediaScanDenial(deny('RPC_ERROR'), true, true).action).toBe('error');
  });
  it('uses authoritative exhaustion and preserves paid-only advanced modes', () => {
    expect(getMediaScanDenial(deny('TRIAL_EXHAUSTED'), true, true).action).toBe('sign_in');
    expect(getMediaScanDenial(deny('UPGRADE_REQUIRED', { plan: 'free', trialChecksRemaining: 0 }), false, true).action).toBe('plans');
    expect(getMediaScanDenial(deny('PAID_ONLY_FEATURE'), true, false).action).toBe('upgrade');
    expect(getMediaScanDenial(deny('INSUFFICIENT_CREDITS'), false, true).action).toBe('plans');
  });
});
