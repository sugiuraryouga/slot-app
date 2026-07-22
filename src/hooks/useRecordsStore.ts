import { useCallback, useState } from "react";
import { computeDiff } from "../lib/diff";
import { uid } from "../lib/id";
import { loadRecords, saveRecords } from "../lib/storage";
import type { BalanceRecord } from "../types/domain";
import type { UseDialogResult } from "./useDialog";

type DialogApi = Pick<UseDialogResult, "openConfirm">;

export function useRecordsStore(dialog: DialogApi) {
  const [records, setRecords] = useState<BalanceRecord[]>(() => loadRecords());

  const addRecord = useCallback((date: string, investment: number, payout: number) => {
    const newRecord: BalanceRecord = {
      id: uid(),
      date,
      investment,
      payout,
      diff: computeDiff(investment, payout),
    };
    setRecords((prev) => {
      const next = [...prev, newRecord];
      saveRecords(next);
      return next;
    });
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

  return { records, addRecord, deleteRecord, total };
}

export type UseRecordsStoreResult = ReturnType<typeof useRecordsStore>;
