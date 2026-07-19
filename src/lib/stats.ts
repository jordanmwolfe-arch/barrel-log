import type { CleaningEntry, RifleProfile } from '../types';

export function totalRounds(rifle: RifleProfile): number {
  return rifle.sessions.reduce((sum, s) => sum + (Number.isFinite(s.roundCount) ? s.roundCount : 0), 0);
}

interface DatedEntry {
  date: string;
  createdAt?: string;
}

// Orders by the user-facing date first; for entries sharing a date, falls
// back to createdAt so same-day sessions/cleanings resolve in the order
// they were actually logged. Entries without createdAt (logged before this
// field existed) sort before ones that have it.
function compareEntries(a: DatedEntry, b: DatedEntry): number {
  if (a.date !== b.date) return a.date < b.date ? -1 : 1;
  const ak = a.createdAt ?? '';
  const bk = b.createdAt ?? '';
  if (ak === bk) return 0;
  return ak < bk ? -1 : 1;
}

function lastCleaning(rifle: RifleProfile): CleaningEntry | null {
  if (rifle.cleanings.length === 0) return null;
  return [...rifle.cleanings].sort((a, b) => compareEntries(b, a))[0];
}

export function lastCleanedDate(rifle: RifleProfile): string | null {
  return lastCleaning(rifle)?.date ?? null;
}

export function roundsSinceLastCleaning(rifle: RifleProfile): number {
  const last = lastCleaning(rifle);
  if (!last) return totalRounds(rifle);
  // Only rounds logged after the last cleaning count — same-day sessions
  // logged before that cleaning don't, but ones logged after it do.
  return rifle.sessions
    .filter((s) => compareEntries(s, last) > 0)
    .reduce((sum, s) => sum + (Number.isFinite(s.roundCount) ? s.roundCount : 0), 0);
}

export function lastSessionDate(rifle: RifleProfile): string | null {
  if (rifle.sessions.length === 0) return null;
  return [...rifle.sessions].sort((a, b) => b.date.localeCompare(a.date))[0].date;
}

export interface LifeProgress {
  target: number;
  rounds: number;
  pct: number; // 0-100, clamped
}

export function barrelLifeProgress(rifle: RifleProfile): LifeProgress | null {
  const target = Number(rifle.expectedLifeRounds);
  if (!Number.isFinite(target) || target <= 0) return null;
  const rounds = totalRounds(rifle);
  const pct = Math.min(100, Math.max(0, (rounds / target) * 100));
  return { target, rounds, pct };
}

export function formatDate(iso: string): string {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

export function todayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
