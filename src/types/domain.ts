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
  machineId?: string; // 新規入力では必須。旧形式のレコードはundefined
  diff: number;
  investment?: number; // 旧形式(投資/回収入力)専用。新規入力では書き込まない
  payout?: number; // 旧形式(投資/回収入力)専用。新規入力では書き込まない
};

export type SessionSlice = {
  rotation: string;
  events: Record<string, number>;
};

export type SessionState = Record<string, SessionSlice>;
