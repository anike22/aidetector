import type { DetectionResult, SavedReport } from '@/pages/detector/detectionEngine';

// Session storage is not a server backup. Never migrate unowned legacy reports
// into an account, since their original owner cannot be established.
function reportKey(userId: string): string {
  return 'aid_detection_reports:v2:' + userId;
}

export function loadAccountReports(userId: string | undefined): SavedReport[] {
  if (!userId) return [];
  try {
    const value = JSON.parse(sessionStorage.getItem(reportKey(userId)) || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function saveAccountReport(userId: string | undefined, result: DetectionResult): boolean {
  if (!userId) return false;
  try {
    const saved = { ...result, id: crypto.randomUUID() };
    sessionStorage.setItem(reportKey(userId), JSON.stringify([saved, ...loadAccountReports(userId)].slice(0, 50)));
    return true;
  } catch {
    return false;
  }
}

export function deleteAccountReport(userId: string | undefined, id: string): boolean {
  if (!userId) return false;
  try {
    sessionStorage.setItem(reportKey(userId), JSON.stringify(loadAccountReports(userId).filter(report => report.id !== id)));
    return true;
  } catch {
    return false;
  }
}
