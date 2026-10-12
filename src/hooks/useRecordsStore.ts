import { useCallback, useMemo, useState } from "react";
import { uid } from "../lib/id";
import { loadRecords, saveRecords } from "../lib/storage";
import type { BalanceRecord, PlayType } from "../types/domain";
import type { UseDialogResult } from "./useDialog";

type DialogApi = Pick<UseDialogResult, "openConfirm">;

export function useRecordsStore(dialog: DialogApi) {
  const [records, setRecords] = useState<BalanceRecord[]>(() => loadRecords());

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

  const resetRecords = useCallback(() => {
    setRecords([]);
    saveRecords([]);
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

  const total = records.reduce((sum, r) => sum + r.diff, 0);

  const dailyTotals = useMemo(() => {
    const map: Record<string, number> = {};
    for (const r of records) map[r.date] = (map[r.date] ?? 0) + r.diff;
    return map;
  }, [records]);

  return { records, addRecord, deleteRecord, resetRecords, total, dailyTotals };
}

export type UseRecordsStoreResult = ReturnType<typeof useRecordsStore>;
