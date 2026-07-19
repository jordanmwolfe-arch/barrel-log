import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useRifles } from '../store';
import { EditableTitle } from '../components/EditableTitle';
import { LoadDataForm } from '../components/LoadDataForm';
import { SessionsSection } from '../components/SessionsSection';
import { CleaningSection } from '../components/CleaningSection';
import { Button, Card, ConfirmDialog, Field, ProgressBar, SectionTitle, Stat } from '../components/ui';
import { barrelLifeProgress, formatDate, lastCleanedDate, roundsSinceLastCleaning, totalRounds } from '../lib/stats';

export function RifleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    getRifle,
    updateRifle,
    updateLoadData,
    deleteRifle,
    addSession,
    updateSession,
    deleteSession,
    addCleaning,
    deleteCleaning,
  } = useRifles();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const rifle = id ? getRifle(id) : undefined;

  if (!rifle) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10 text-center">
        <p className="text-slate-400">Rifle not found.</p>
        <Link to="/" className="mt-3 inline-block text-amber-500 hover:underline">
          Back to all rifles
        </Link>
      </div>
    );
  }

  const rounds = totalRounds(rifle);
  const sinceClean = roundsSinceLastCleaning(rifle);
  const lastClean = lastCleanedDate(rifle);
  const life = barrelLifeProgress(rifle);

  return (
    <div className="mx-auto max-w-2xl px-4 pt-6 pb-[calc(4rem+env(safe-area-inset-bottom))]">
      <Link to="/" className="mb-3 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-300">
        ← All rifles
      </Link>

      <div className="mb-4 flex items-start justify-between gap-2">
        <EditableTitle
          value={rifle.title}
          onChange={(title) => updateRifle(rifle.id, { title })}
          className="text-2xl font-bold text-slate-100"
        />
      </div>

      <div className="mb-4 grid grid-cols-3 gap-2">
        <Stat label="Total rounds" value={rounds} />
        <Stat label="Since cleaning" value={sinceClean} />
        <Stat label="Last cleaned" value={lastClean ? formatDate(lastClean) : '—'} />
      </div>

      {life && (
        <Card className="mb-4">
          <ProgressBar
            pct={life.pct}
            label={`${life.rounds} / ${life.target} rounds · ${Math.round(life.pct)}% of expected barrel life`}
          />
        </Card>
      )}

      <Card className="mb-4">
        <div className="grid grid-cols-2 gap-3">
          <Field
            label="Caliber / cartridge"
            value={rifle.caliber}
            onChange={(e) => updateRifle(rifle.id, { caliber: e.target.value })}
            placeholder="e.g. 6.5 Creedmoor"
          />
          <Field
            label="Notes"
            value={rifle.notes}
            onChange={(e) => updateRifle(rifle.id, { notes: e.target.value })}
            placeholder="Any other details..."
          />
        </div>
      </Card>

      <Card className="mb-4">
        <SectionTitle>Barrel Details</SectionTitle>
        <div className="grid grid-cols-2 gap-3">
          <Field
            label="Barrel maker"
            value={rifle.barrelMaker}
            onChange={(e) => updateRifle(rifle.id, { barrelMaker: e.target.value })}
            placeholder="e.g. Patriot Valley Arms"
          />
          <Field
            label="Twist rate"
            value={rifle.barrelTwist}
            onChange={(e) => updateRifle(rifle.id, { barrelTwist: e.target.value })}
            placeholder="e.g. 1:8"
          />
          <Field
            label="Barrel length (in)"
            value={rifle.barrelLength}
            onChange={(e) => updateRifle(rifle.id, { barrelLength: e.target.value })}
            placeholder="e.g. 24"
            inputMode="decimal"
          />
          <Field
            label="Expected life (rounds)"
            value={rifle.expectedLifeRounds}
            onChange={(e) => updateRifle(rifle.id, { expectedLifeRounds: e.target.value })}
            placeholder="e.g. 3000"
            inputMode="numeric"
          />
        </div>
      </Card>

      <Card className="mb-4">
        <SectionTitle>Load Data</SectionTitle>
        <LoadDataForm loadData={rifle.loadData} onChange={(loadData) => updateLoadData(rifle.id, loadData)} />
      </Card>

      <div className="mb-4">
        <SessionsSection
          sessions={rifle.sessions}
          onAdd={(session) => addSession(rifle.id, session)}
          onUpdate={(sessionId, session) => updateSession(rifle.id, sessionId, session)}
          onDelete={(sessionId) => deleteSession(rifle.id, sessionId)}
        />
      </div>

      <div className="mb-6">
        <CleaningSection
          cleanings={rifle.cleanings}
          onAdd={(cleaning) => addCleaning(rifle.id, cleaning)}
          onDelete={(cleaningId) => deleteCleaning(rifle.id, cleaningId)}
        />
      </div>

      <Button variant="danger" onClick={() => setConfirmDelete(true)}>
        Delete rifle profile
      </Button>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this rifle profile?"
        description={`This will permanently delete "${rifle.title}" along with all its sessions and cleaning history.`}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          deleteRifle(rifle.id);
          navigate('/');
        }}
      />
    </div>
  );
}
