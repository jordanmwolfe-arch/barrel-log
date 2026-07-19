import { useState } from 'react';
import type { Session } from '../types';
import { Button, Card, Field, SectionTitle, TextAreaField } from './ui';
import { formatDate, todayIso } from '../lib/stats';

interface SessionFormState {
  date: string;
  roundCount: string;
  chronoSd: string;
  chronoEs: string;
  notes: string;
}

const emptyForm = (): SessionFormState => ({
  date: todayIso(),
  roundCount: '',
  chronoSd: '',
  chronoEs: '',
  notes: '',
});

const formFromSession = (session: Session): SessionFormState => ({
  date: session.date,
  roundCount: String(session.roundCount),
  chronoSd: session.chronoSd,
  chronoEs: session.chronoEs,
  notes: session.notes,
});

export function SessionsSection({
  sessions,
  onAdd,
  onUpdate,
  onDelete,
}: {
  sessions: Session[];
  onAdd: (session: Omit<Session, 'id'>) => void;
  onUpdate: (sessionId: string, session: Omit<Session, 'id'>) => void;
  onDelete: (sessionId: string) => void;
}) {
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<SessionFormState>(emptyForm());

  const sorted = [...sessions].sort((a, b) => b.date.localeCompare(a.date));
  const formOpen = adding || editingId !== null;

  const startAdd = () => {
    setForm(emptyForm());
    setEditingId(null);
    setAdding(true);
  };

  const startEdit = (session: Session) => {
    setForm(formFromSession(session));
    setAdding(false);
    setEditingId(session.id);
  };

  const cancel = () => {
    setAdding(false);
    setEditingId(null);
  };

  const submit = () => {
    const count = Number(form.roundCount);
    if (!form.date || !Number.isFinite(count) || count <= 0) return;
    const payload = {
      date: form.date,
      roundCount: count,
      notes: form.notes.trim(),
      chronoSd: form.chronoSd.trim(),
      chronoEs: form.chronoEs.trim(),
    };
    if (editingId) {
      onUpdate(editingId, payload);
    } else {
      onAdd(payload);
    }
    setForm(emptyForm());
    setAdding(false);
    setEditingId(null);
  };

  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <SectionTitle>Sessions</SectionTitle>
        {!formOpen && (
          <Button variant="primary" onClick={startAdd}>
            + Log session
          </Button>
        )}
      </div>

      {formOpen && (
        <div className="mb-4 space-y-3 rounded-xl border border-slate-800 bg-slate-950/40 p-3">
          <div className="grid grid-cols-2 gap-3">
            <Field
              label="Date"
              type="date"
              value={form.date}
              onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
            />
            <Field
              label="Round count"
              type="number"
              inputMode="numeric"
              min={1}
              value={form.roundCount}
              onChange={(e) => setForm((f) => ({ ...f, roundCount: e.target.value }))}
              placeholder="e.g. 20"
            />
            <Field
              label="Chrono SD (ft/s)"
              value={form.chronoSd}
              onChange={(e) => setForm((f) => ({ ...f, chronoSd: e.target.value }))}
              placeholder="optional"
              inputMode="decimal"
            />
            <Field
              label="Chrono ES (ft/s)"
              value={form.chronoEs}
              onChange={(e) => setForm((f) => ({ ...f, chronoEs: e.target.value }))}
              placeholder="optional"
              inputMode="decimal"
            />
          </div>
          <TextAreaField
            label="Notes (optional)"
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            placeholder="Conditions, groups, velocity..."
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={cancel}>
              Cancel
            </Button>
            <Button variant="primary" onClick={submit}>
              {editingId ? 'Save changes' : 'Save session'}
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
                    onClick={() => startEdit(session)}
                    className="text-xs text-slate-600 hover:text-amber-400"
                    aria-label="Edit session"
                  >
                    Edit
                  </button>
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
