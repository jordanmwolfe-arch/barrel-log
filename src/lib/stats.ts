import type { RifleProfile } from '../types';

export function totalRounds(rifle: RifleProfile): number {
  return rifle.sessions.reduce((sum, s) => sum + (Number.isFinite(s.roundCount) ? s.roundCount : 0), 0);
}

export function lastCleanedDate(rifle: RifleProfile): string | null {
  if (rifle.cleanings.length === 0) return null;
  return [...rifle.cleanings].sort((a, b) => b.date.localeCompare(a.date))[0].date;
}

export function roundsSinceLastCleaning(rifle: RifleProfile): number {
  const lastClean = lastCleanedDate(rifle);
  if (!lastClean) return totalRounds(rifle);
  return rifle.sessions
    .filter((s) => s.date >= lastClean)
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
