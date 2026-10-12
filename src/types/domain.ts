export type MachineButton = {
  id: string;
  name: string;
};

export type Machine = {
  id: string;
  name: string;
  buttons: MachineButton[];
};

export type PlayType = "hyena" | "settei";

export type BalanceRecord = {
  id: string;
  date: string; // "YYYY-MM-DD" (ローカル日付)
  machineId?: string; // 新規入力では必須。旧形式のレコードはundefined
  diff: number;
  investment?: number; // 旧形式(投資/回収入力)専用。新規入力では書き込まない
  payout?: number; // 旧形式(投資/回収入力)専用。新規入力では書き込まない
  playType?: PlayType; // 新規入力では必須。旧形式のレコードはundefined(「未分類」として扱う)
};

export type SessionSlice = {
  rotation: string;
  events: Record<string, number>;
};

export type SessionState = Record<string, SessionSlice>;
