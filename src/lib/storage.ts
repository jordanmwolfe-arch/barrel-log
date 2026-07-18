import type { RifleProfile } from '../types';

const STORAGE_KEY = 'barrel-log:rifles';

export function loadRifles(): RifleProfile[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as RifleProfile[];
  } catch {
    return [];
  }
}

export function saveRifles(rifles: RifleProfile[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(rifles));
}

export function exportRiflesAsJson(rifles: RifleProfile[]): string {
  return JSON.stringify({ exportedAt: new Date().toISOString(), rifles }, null, 2);
}

export function parseImportedRifles(json: string): RifleProfile[] {
  const parsed = JSON.parse(json);
  const rifles = Array.isArray(parsed) ? parsed : parsed?.rifles;
  if (!Array.isArray(rifles)) {
    throw new Error('File does not contain a valid Barrel Log backup.');
  }
  return rifles as RifleProfile[];
}
