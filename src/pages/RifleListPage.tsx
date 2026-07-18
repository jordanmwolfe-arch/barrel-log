import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useRifles } from '../store';
import { Button, Card, ProgressBar } from '../components/ui';
import { barrelLifeProgress, totalRounds, lastSessionDate, formatDate } from '../lib/stats';
import { exportRiflesAsJson, parseImportedRifles } from '../lib/storage';

export function RifleListPage() {
  const { rifles, addRifle, replaceAll } = useRifles();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const handleAdd = () => {
    const rifle = addRifle('New Rifle');
    navigate(`/rifle/${rifle.id}`);
  };

  const handleExport = () => {
    const json = exportRiflesAsJson(rifles);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `barrel-log-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (file: File) => {
    setImportError(null);
    try {
      const text = await file.text();
      const imported = parseImportedRifles(text);
      replaceAll(imported);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Failed to import file.');
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 pb-24 pt-6">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-100">Barrel Log</h1>
          <p className="text-sm text-slate-500">Track load data, round counts, and cleanings.</p>
        </div>
      </header>

      {rifles.length === 0 ? (
        <Card className="text-center">
          <p className="text-sm text-slate-400">No rifle profiles yet.</p>
          <Button variant="primary" className="mt-3" onClick={handleAdd}>
            + Add your first rifle
          </Button>
        </Card>
      ) : (
        <div className="space-y-3">
          {rifles.map((rifle) => {
            const rounds = totalRounds(rifle);
            const lastDate = lastSessionDate(rifle);
            const life = barrelLifeProgress(rifle);
            return (
              <Link key={rifle.id} to={`/rifle/${rifle.id}`}>
                <Card className="transition-colors hover:border-amber-700/60">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-slate-100">{rifle.title || 'Untitled rifle'}</h3>
                      <p className="truncate text-xs text-slate-500">
                        {rifle.caliber || 'No caliber set'}
                        {lastDate ? ` · Last session ${formatDate(lastDate)}` : ''}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className="text-lg font-semibold tabular-nums text-amber-500">{rounds}</div>
                      <div className="text-[11px] uppercase tracking-wide text-slate-500">rounds</div>
                    </div>
                  </div>
                  {life && (
                    <div className="mt-3">
                      <ProgressBar pct={life.pct} />
                    </div>
                  )}
                </Card>
              </Link>
            );
          })}
        </div>
      )}

      <div className="fixed inset-x-0 bottom-0 border-t border-slate-800 bg-slate-950/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-2 px-4 py-3">
          <div className="flex gap-2">
            <Button onClick={handleExport} disabled={rifles.length === 0}>
              Export
            </Button>
            <Button onClick={() => fileInputRef.current?.click()}>Import</Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleImportFile(file);
                e.target.value = '';
              }}
            />
          </div>
          <Button variant="primary" onClick={handleAdd}>
            + Add Rifle
          </Button>
        </div>
        {importError && <p className="px-4 pb-2 text-xs text-red-400">{importError}</p>}
      </div>
    </div>
  );
}
