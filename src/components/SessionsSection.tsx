import { useState } from 'react';
import type { Session } from '../types';
import { Button, Card, Field, SectionTitle, TextAreaField } from './ui';
import { formatDate, todayIso } from '../lib/stats';

export function SessionsSection({
  sessions,
  onAdd,
  onDelete,
}: {
  sessions: Session[];
  onAdd: (session: Omit<Session, 'id'>) => void;
  onDelete: (sessionId: string) => void;
}) {
  const [adding, setAdding] = useState(false);
  const [date, setDate] = useState(todayIso());
  const [roundCount, setRoundCount] = useState('');
  const [chronoSd, setChronoSd] = useState('');
  const [chronoEs, setChronoEs] = useState('');
  const [notes, setNotes] = useState('');

  const sorted = [...sessions].sort((a, b) => b.date.localeCompare(a.date));

  const submit = () => {
    const count = Number(roundCount);
    if (!date || !Number.isFinite(count) || count <= 0) return;
    onAdd({ date, roundCount: count, notes: notes.trim(), chronoSd: chronoSd.trim(), chronoEs: chronoEs.trim() });
    setDate(todayIso());
    setRoundCount('');
    setChronoSd('');
    setChronoEs('');
    setNotes('');
    setAdding(false);
  };

  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <SectionTitle>Sessions</SectionTitle>
        {!adding && (
          <Button variant="primary" onClick={() => setAdding(true)}>
            + Log session
          </Button>
        )}
      </div>

      {adding && (
        <div className="mb-4 space-y-3 rounded-xl border border-slate-800 bg-slate-950/40 p-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            <Field
              label="Round count"
              type="number"
              inputMode="numeric"
              min={1}
              value={roundCount}
              onChange={(e) => setRoundCount(e.target.value)}
              placeholder="e.g. 20"
            />
            <Field
              label="Chrono SD (ft/s)"
              value={chronoSd}
              onChange={(e) => setChronoSd(e.target.value)}
              placeholder="optional"
              inputMode="decimal"
            />
            <Field
              label="Chrono ES (ft/s)"
              value={chronoEs}
              onChange={(e) => setChronoEs(e.target.value)}
              placeholder="optional"
              inputMode="decimal"
            />
          </div>
          <TextAreaField
            label="Notes (optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Conditions, groups, velocity..."
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setAdding(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={submit}>
              Save session
            </Button>
          </div>
        </div>
      )}

      {sorted.length === 0 ? (
        <p className="text-sm text-slate-500">No sessions logged yet.</p>
      ) : (
        <ul className="divide-y divide-slate-800">
          {sorted.map((session) => {
            const chronoBits = [
              session.chronoSd && `SD ${session.chronoSd}`,
              session.chronoEs && `ES ${session.chronoEs}`,
            ].filter(Boolean);
            return (
              <li key={session.id} className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-200">{formatDate(session.date)}</div>
                  {chronoBits.length > 0 && (
                    <div className="mt-0.5 text-xs text-slate-500">{chronoBits.join(' · ')}</div>
                  )}
                  {session.notes && <div className="mt-0.5 truncate text-xs text-slate-500">{session.notes}</div>}
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="text-sm font-semibold tabular-nums text-amber-500">
                    {session.roundCount} rds
                  </span>
                  <button
                    onClick={() => onDelete(session.id)}
                    className="text-xs text-slate-600 hover:text-red-400"
                    aria-label="Delete session"
                  >
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
