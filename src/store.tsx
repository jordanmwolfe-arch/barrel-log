import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { CleaningEntry, LoadData, RifleProfile, Session } from './types';
import { createRifleProfile } from './types';
import { loadRifles, saveRifles } from './lib/storage';

interface RiflesContextValue {
  rifles: RifleProfile[];
  getRifle: (id: string) => RifleProfile | undefined;
  addRifle: (title: string) => RifleProfile;
  updateRifle: (
    id: string,
    patch: Partial<
      Pick<RifleProfile, 'title' | 'caliber' | 'notes' | 'barrelMaker' | 'barrelTwist' | 'barrelLength' | 'expectedLifeRounds'>
    >,
  ) => void;
  updateLoadData: (id: string, loadData: LoadData) => void;
  deleteRifle: (id: string) => void;
  addSession: (id: string, session: Omit<Session, 'id'>) => void;
  updateSession: (id: string, sessionId: string, patch: Partial<Omit<Session, 'id'>>) => void;
  deleteSession: (id: string, sessionId: string) => void;
  addCleaning: (id: string, cleaning: Omit<CleaningEntry, 'id'>) => void;
  updateCleaning: (id: string, cleaningId: string, patch: Partial<Omit<CleaningEntry, 'id'>>) => void;
  deleteCleaning: (id: string, cleaningId: string) => void;
  replaceAll: (rifles: RifleProfile[]) => void;
}

const RiflesContext = createContext<RiflesContextValue | null>(null);

export function RiflesProvider({ children }: { children: ReactNode }) {
  const [rifles, setRifles] = useState<RifleProfile[]>(() => loadRifles());

  useEffect(() => {
    saveRifles(rifles);
  }, [rifles]);

  const value = useMemo<RiflesContextValue>(() => {
    const updateOne = (id: string, updater: (r: RifleProfile) => RifleProfile) => {
      setRifles((prev) => prev.map((r) => (r.id === id ? updater(r) : r)));
    };

    return {
      rifles,
      getRifle: (id) => rifles.find((r) => r.id === id),
      addRifle: (title) => {
        const rifle = createRifleProfile(title);
        setRifles((prev) => [...prev, rifle]);
        return rifle;
      },
      updateRifle: (id, patch) => updateOne(id, (r) => ({ ...r, ...patch })),
      updateLoadData: (id, loadData) => updateOne(id, (r) => ({ ...r, loadData })),
      deleteRifle: (id) => setRifles((prev) => prev.filter((r) => r.id !== id)),
      addSession: (id, session) =>
        updateOne(id, (r) => ({
          ...r,
          sessions: [...r.sessions, { ...session, id: crypto.randomUUID(), createdAt: new Date().toISOString() }],
        })),
      updateSession: (id, sessionId, patch) =>
        updateOne(id, (r) => ({
          ...r,
          sessions: r.sessions.map((s) => (s.id === sessionId ? { ...s, ...patch } : s)),
        })),
      deleteSession: (id, sessionId) =>
        updateOne(id, (r) => ({ ...r, sessions: r.sessions.filter((s) => s.id !== sessionId) })),
      addCleaning: (id, cleaning) =>
        updateOne(id, (r) => ({
          ...r,
          cleanings: [...r.cleanings, { ...cleaning, id: crypto.randomUUID(), createdAt: new Date().toISOString() }],
        })),
      updateCleaning: (id, cleaningId, patch) =>
        updateOne(id, (r) => ({
          ...r,
          cleanings: r.cleanings.map((c) => (c.id === cleaningId ? { ...c, ...patch } : c)),
        })),
      deleteCleaning: (id, cleaningId) =>
        updateOne(id, (r) => ({ ...r, cleanings: r.cleanings.filter((c) => c.id !== cleaningId) })),
      replaceAll: (next) => setRifles(next),
    };
  }, [rifles]);

  return <RiflesContext.Provider value={value}>{children}</RiflesContext.Provider>;
}

export function useRifles() {
  const ctx = useContext(RiflesContext);
  if (!ctx) throw new Error('useRifles must be used within a RiflesProvider');
  return ctx;
}
