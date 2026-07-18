import type { LoadData } from '../types';
import { Field } from './ui';

export function LoadDataForm({
  loadData,
  onChange,
}: {
  loadData: LoadData;
  onChange: (loadData: LoadData) => void;
}) {
  const set = <K extends keyof LoadData>(key: K, value: LoadData[K]) => {
    onChange({ ...loadData, [key]: value });
  };

  return (
    <div className="grid grid-cols-2 gap-3">
      <Field
        label="Brass"
        value={loadData.brassType}
        onChange={(e) => set('brassType', e.target.value)}
        placeholder="e.g. Lapua"
      />
      <Field
        label="Bullet"
        value={loadData.bulletType}
        onChange={(e) => set('bulletType', e.target.value)}
        placeholder="e.g. Berger 140gr Hybrid"
      />
      <Field
        label="Powder"
        value={loadData.powderType}
        onChange={(e) => set('powderType', e.target.value)}
        placeholder="e.g. H4350"
      />
      <Field
        label="Charge weight (gr)"
        value={loadData.chargeWeight}
        onChange={(e) => set('chargeWeight', e.target.value)}
        placeholder="e.g. 42.5"
        inputMode="decimal"
      />
      <Field
        label="Velocity (ft/s)"
        value={loadData.velocityFps}
        onChange={(e) => set('velocityFps', e.target.value)}
        placeholder="e.g. 2790"
        inputMode="decimal"
      />
      <Field
        label="COAL (in)"
        value={loadData.coal}
        onChange={(e) => set('coal', e.target.value)}
        placeholder="e.g. 2.260"
        inputMode="decimal"
      />
      <Field
        label="Case trim length (in)"
        value={loadData.caseTrimLength}
        onChange={(e) => set('caseTrimLength', e.target.value)}
        placeholder="e.g. 1.630"
        inputMode="decimal"
      />
      <Field
        label="Base to shoulder (in)"
        value={loadData.caseBaseToShoulder}
        onChange={(e) => set('caseBaseToShoulder', e.target.value)}
        placeholder="e.g. 1.560"
        inputMode="decimal"
      />
      <Field
        label="Primer"
        value={loadData.primerType}
        onChange={(e) => set('primerType', e.target.value)}
        placeholder="e.g. CCI BR2"
      />
    </div>
  );
}
