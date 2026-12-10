import { useCallback, useMemo, useState } from "react";
import { uid } from "../lib/id";
import {
  DEFAULT_BASELINE,
  loadAddedHours,
  loadBaseline,
  loadDailyHours,
  loadRecords,
  saveAddedHours,
  saveBaseline,
  saveDailyHours,
  saveRecords,
} from "../lib/storage";
import type { BalanceBaseline, BalanceRecord, DailyHours, PlayType } from "../types/domain";
import type { UseDialogResult } from "./useDialog";

type DialogApi = Pick<UseDialogResult, "openConfirm">;

export function useRecordsStore(dialog: DialogApi) {
  const [records, setRecords] = useState<BalanceRecord[]>(() => loadRecords());
  const [dailyHours, setDailyHours] = useState<DailyHours>(() => loadDailyHours());
  const [baseline, setBaselineState] = useState<BalanceBaseline>(() => loadBaseline());
  const [addedHours, setAddedHours] = useState<number>(() => loadAddedHours());

  // 初期値と、以前の日別入力(現在は入力UIなし・合計にだけ含める)の稼働時間
  const fixedHours = baseline.hours + Object.values(dailyHours).reduce((sum, h) => sum + h, 0);

  const addRecord = useCallback(
    (date: string, machineId: string, diff: number, playType: PlayType) => {
      const newRecord: BalanceRecord = { id: uid(), date, machineId, diff, playType };
      setRecords((prev) => {
        const next = [...prev, newRecord];
        saveRecords(next);
        return next;
      });
    },
    [],
  );

  // カレンダー下の＋/−ボタンで累計稼働を増減する。累計稼働は0未満にしない
  const adjustHours = useCallback(
    (delta: number) => {
      setAddedHours((prev) => {
        const next = Math.max(prev + delta, -fixedHours);
        saveAddedHours(next);
        return next;
      });
    },
    [fixedHours],
  );

  const setBaseline = useCallback((next: BalanceBaseline) => {
    setBaselineState(next);
    saveBaseline(next);
  }, []);

  const resetRecords = useCallback(() => {
    setRecords([]);
    saveRecords([]);
    setDailyHours({});
    saveDailyHours({});
    setAddedHours(0);
    saveAddedHours(0);
    setBaselineState({ ...DEFAULT_BASELINE });
    saveBaseline({ ...DEFAULT_BASELINE });
  }, []);

  const deleteRecord = useCallback(
    async (recordId: string) => {
      const target = records.find((r) => r.id === recordId);
      if (!target) return;
      const confirmed = await dialog.openConfirm({
        title: "記録を削除",
        message: `${target.date} の記録を削除しますか？`,
        danger: true,
      });
      if (!confirmed) return;
      setRecords((prev) => {
        const next = prev.filter((r) => r.id !== recordId);
        saveRecords(next);
        return next;
      });
    },
    [dialog, records],
  );

  // 累計収支・累計稼働は設定画面の初期値(導入前の累計)を含む
  const total = baseline.diff + records.reduce((sum, r) => sum + r.diff, 0);
  const totalHours = fixedHours + addedHours;
  const hourlyRate = totalHours > 0 ? Math.round(total / totalHours) : null;

  const dailyTotals = useMemo(() => {
    const map: Record<string, number> = {};
    for (const r of records) map[r.date] = (map[r.date] ?? 0) + r.diff;
    return map;
  }, [records]);

  return {
    records,
    dailyHours,
    addedHours,
    baseline,
    addRecord,
    deleteRecord,
    adjustHours,
    setBaseline,
    resetRecords,
    total,
    totalHours,
    hourlyRate,
    dailyTotals,
  };
}

export type UseRecordsStoreResult = ReturnType<typeof useRecordsStore>;
