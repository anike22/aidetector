import { useId, useState } from 'react';

const sevenDays = 7 * 24 * 60 * 60 * 1000;
const scanThreshold = 3;
type ReviewState = { scans: number; snoozedUntil: number; opened: boolean };
const initialState: ReviewState = { scans: 0, snoozedUntil: 0, opened: false };

function readReviewState(key: string): ReviewState | undefined {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (saved && Number.isFinite(saved.scans) && Number.isFinite(saved.snoozedUntil)) {
      return { scans: saved.scans, snoozedUntil: saved.snoozedUntil, opened: saved.opened === true };
    }
  } catch {
    // Storage may be blocked or cleared.
  }
}

export function useReviewPrompt(identity: string | undefined, eligible: boolean) {
  const key = `aidetector.review-prompt.v1.${identity ?? 'guest'}`;
  const headingId = useId();
  const [snapshot, setSnapshot] = useState<{ key: string; state: ReviewState }>();
  const state = snapshot?.key === key ? snapshot.state : undefined;

  function update(change: (previous: ReviewState) => ReviewState) {
    const next = change(readReviewState(key) ?? state ?? initialState);
    setSnapshot({ key, state: next });
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Keep the prompt usable for this page when storage is blocked.
    }
  }

  return {
    headingId,
    visible: eligible && !!state && state.scans >= scanThreshold && !state.opened && Date.now() >= state.snoozedUntil,
    recordSuccessfulScan() {
      if (eligible) update(previous => ({ ...previous, scans: Math.min(previous.scans + 1, scanThreshold) }));
    },
    snooze: () => update(previous => ({ ...previous, snoozedUntil: Date.now() + sevenDays })),
    markOpened: () => update(previous => ({ ...previous, opened: true })),
  };
}
