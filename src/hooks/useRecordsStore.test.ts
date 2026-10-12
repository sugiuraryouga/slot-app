import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useRecordsStore } from "./useRecordsStore";

function makeDialog() {
  return {
    openConfirm: vi.fn<() => Promise<boolean>>(),
  };
}

beforeEach(() => {
  localStorage.clear();
});

describe("useRecordsStore", () => {
  it("starts with no records", () => {
    const dialog = makeDialog();
    const { result } = renderHook(() => useRecordsStore(dialog));
    expect(result.current.records).toEqual([]);
    expect(result.current.total).toBe(0);
  });

  it("adds a record with the given machineId and diff", () => {
    const dialog = makeDialog();
    const { result } = renderHook(() => useRecordsStore(dialog));

    act(() => {
      result.current.addRecord("2026-07-17", "m1", 500, "hyena");
    });

    expect(result.current.records).toHaveLength(1);
    expect(result.current.records[0]).toMatchObject({
      date: "2026-07-17",
      machineId: "m1",
      diff: 500,
      playType: "hyena",
    });
    expect(result.current.total).toBe(500);
  });

  it("sums diffs across multiple records for the total", () => {
    const dialog = makeDialog();
    const { result } = renderHook(() => useRecordsStore(dialog));

    act(() => {
      result.current.addRecord("2026-07-16", "m1", 500, "hyena");
      result.current.addRecord("2026-07-17", "m1", -1000, "settei");
    });

    expect(result.current.total).toBe(-500);
  });

  it("sums diffs per date across machines for dailyTotals", () => {
    const dialog = makeDialog();
    const { result } = renderHook(() => useRecordsStore(dialog));

    act(() => {
      result.current.addRecord("2026-07-17", "m1", 500, "hyena");
      result.current.addRecord("2026-07-17", "m2", -200, "settei");
      result.current.addRecord("2026-07-18", "m1", 1000, "hyena");
    });

    expect(result.current.dailyTotals).toEqual({ "2026-07-17": 300, "2026-07-18": 1000 });
  });

  it("deletes a record only when the confirm dialog resolves true", async () => {
    const dialog = makeDialog();
    const { result } = renderHook(() => useRecordsStore(dialog));

    act(() => {
      result.current.addRecord("2026-07-17", "m1", 500, "hyena");
    });
    const recordId = result.current.records[0].id;

    dialog.openConfirm.mockResolvedValueOnce(false);
    await act(async () => {
      await result.current.deleteRecord(recordId);
    });
    expect(result.current.records).toHaveLength(1);

    dialog.openConfirm.mockResolvedValueOnce(true);
    await act(async () => {
      await result.current.deleteRecord(recordId);
    });
    expect(result.current.records).toHaveLength(0);
  });

  it("resets all records and clears storage", () => {
    const dialog = makeDialog();
    const { result } = renderHook(() => useRecordsStore(dialog));

    act(() => {
      result.current.addRecord("2026-07-17", "m1", 500, "hyena");
      result.current.resetRecords();
    });

    expect(result.current.records).toEqual([]);
    expect(result.current.total).toBe(0);
  });
});
