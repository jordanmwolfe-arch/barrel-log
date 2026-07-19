export interface LoadData {
  brassType: string;
  bulletType: string;
  powderType: string;
  chargeWeight: string;
  velocityFps: string;
  coal: string;
  caseTrimLength: string;
  caseBaseToShoulder: string;
  primerType: string;
}

export interface Session {
  id: string;
  date: string; // ISO date (yyyy-mm-dd), user-editable
  createdAt?: string; // ISO timestamp when logged; used to order same-day entries
  roundCount: number;
  notes: string;
  chronoSd: string; // standard deviation, ft/s
  chronoEs: string; // extreme spread, ft/s
}

export interface CleaningEntry {
  id: string;
  date: string; // ISO date (yyyy-mm-dd), user-editable
  createdAt?: string; // ISO timestamp when logged; used to order same-day entries
  notes: string;
}

export interface RifleProfile {
  id: string;
  title: string;
  caliber: string;
  notes: string;
  barrelMaker: string;
  barrelTwist: string;
  barrelLength: string;
  expectedLifeRounds: string;
  loadData: LoadData;
  sessions: Session[];
  cleanings: CleaningEntry[];
  createdAt: string; // ISO timestamp
}

export const emptyLoadData = (): LoadData => ({
  brassType: '',
  bulletType: '',
  powderType: '',
  chargeWeight: '',
  velocityFps: '',
  coal: '',
  caseTrimLength: '',
  caseBaseToShoulder: '',
  primerType: '',
});

export const createRifleProfile = (title: string): RifleProfile => ({
  id: crypto.randomUUID(),
  title,
  caliber: '',
  notes: '',
  barrelMaker: '',
  barrelTwist: '',
  barrelLength: '',
  expectedLifeRounds: '',
  loadData: emptyLoadData(),
  sessions: [],
  cleanings: [],
  createdAt: new Date().toISOString(),
});
