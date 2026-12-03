// Descriptive metrics only, never an authorship or AI-detection test.
export type WritingMetrics = { keyEvents: number; deletionKeyEvents: number; pauses: number; pasteEvents: number };
export type WritingSession = WritingMetrics & { startedAt: string; finishedAt: string; elapsedMs: number; words: number };
export const emptyWritingMetrics = (): WritingMetrics => ({keyEvents:0,deletionKeyEvents:0,pauses:0,pasteEvents:0});
export function countWritingWords(text: string): number {
  return (text.match(/\S+/g) || []).length;
}
export function writingWordsPerMinute(words: number, elapsedMs: number): number | null {
  return elapsedMs >= 1000 ? Math.round(words * 60000 / elapsedMs) : null;
}
export function formatWritingSessionReport(s: WritingSession): string {
  return [
    'AIDetector.cx — Writing session activity report',
    'Session started (UTC): ' + s.startedAt,
    'Session ended (UTC): ' + s.finishedAt,
    'Elapsed time: ' + (s.elapsedMs / 1000).toFixed(1) + ' seconds',
    'Final word count: ' + s.words,
    'Average words per minute (whole session): ' + (writingWordsPerMinute(s.words,s.elapsedMs) ?? 'Not enough elapsed time'),
    'Editor keydown events: ' + s.keyEvents,
    'Backspace/Delete keydown events: ' + s.deletionKeyEvents,
    'Observed pauses (at least two seconds after an editor key event): ' + s.pauses,
    'Observed paste events: ' + s.pasteEvents,
    '',
    'This report describes activity observed in this browser editor only. Key events are not character counts. Input methods and assistive technologies can produce different patterns. Paste events do not establish content origin.',
    'It does not verify authorship, determine whether AI was used, or constitute a tamper-resistant certificate.',
    'The written text is not included in this export.',
  ].join('\n');
}
