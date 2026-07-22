export type MachineButton = {
  id: string;
  name: string;
};

export type Machine = {
  id: string;
  name: string;
  buttons: MachineButton[];
};

export type BalanceRecord = {
  id: string;
  date: string; // "YYYY-MM-DD" (ローカル日付)
  investment: number;
  payout: number;
  diff: number;
};

export type SessionSlice = {
  rotation: string;
  events: Record<string, number>;
};

export type SessionState = Record<string, SessionSlice>;
