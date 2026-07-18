import { useState } from 'react';
import type { CleaningEntry } from '../types';
import { Button, Card, Field, SectionTitle, TextAreaField } from './ui';
import { formatDate, todayIso } from '../lib/stats';

export function CleaningSection({
  cleanings,
  onAdd,
  onDelete,
}: {
  cleanings: CleaningEntry[];
  onAdd: (cleaning: Omit<CleaningEntry, 'id'>) => void;
  onDelete: (cleaningId: string) => void;
}) {
  const [adding, setAdding] = useState(false);
  const [date, setDate] = useState(todayIso());
  const [notes, setNotes] = useState('');

  const sorted = [...cleanings].sort((a, b) => b.date.localeCompare(a.date));

  const submit = () => {
    if (!date) return;
    onAdd({ date, notes: notes.trim() });
    setDate(todayIso());
    setNotes('');
    setAdding(false);
  };

  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <SectionTitle>Cleaning Log</SectionTitle>
        {!adding && <Button variant="primary" onClick={() => setAdding(true)}>+ Log cleaning</Button>}
      </div>

      {adding && (
        <div className="mb-4 space-y-3 rounded-xl border border-slate-800 bg-slate-950/40 p-3">
          <Field label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <TextAreaField
            label="Notes (optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Products used, patches until clean, bore condition..."
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setAdding(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={submit}>
              Save cleaning
            </Button>
          </div>
        </div>
      )}

      {sorted.length === 0 ? (
        <p className="text-sm text-slate-500">No cleanings logged yet.</p>
      ) : (
        <ul className="divide-y divide-slate-800">
          {sorted.map((entry) => (
            <li key={entry.id} className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
              <div className="min-w-0">
                <div className="text-sm font-medium text-slate-200">{formatDate(entry.date)}</div>
                {entry.notes && <div className="mt-0.5 truncate text-xs text-slate-500">{entry.notes}</div>}
              </div>
              <button
                onClick={() => onDelete(entry.id)}
                className="shrink-0 text-xs text-slate-600 hover:text-red-400"
                aria-label="Delete cleaning entry"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
