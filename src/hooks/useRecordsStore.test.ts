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

  it("defaults the baseline to 452.5 hours and 0 diff", () => {
    const dialog = makeDialog();
    const { result } = renderHook(() => useRecordsStore(dialog));

    expect(result.current.baseline).toEqual({ hours: 452.5, diff: 0 });
    expect(result.current.totalHours).toBe(452.5);
    expect(result.current.total).toBe(0);
  });

  it("adds the baseline to total, totalHours and hourlyRate", () => {
    const dialog = makeDialog();
    const { result } = renderHook(() => useRecordsStore(dialog));

    act(() => {
      result.current.setBaseline({ hours: 10, diff: 20000 });
      result.current.addRecord("2026-07-16", "m1", 10000, "hyena");
    });
    act(() => {
      result.current.adjustHours(5);
    });

    expect(result.current.total).toBe(30000);
    expect(result.current.totalHours).toBe(15);
    expect(result.current.hourlyRate).toBe(2000);
  });

  it("computes hourlyRate as total divided by totalHours", () => {
    const dialog = makeDialog();
    const { result } = renderHook(() => useRecordsStore(dialog));

    act(() => {
      result.current.setBaseline({ hours: 0, diff: 0 });
      result.current.addRecord("2026-07-16", "m1", 4000, "hyena");
      result.current.addRecord("2026-07-17", "m1", -1000, "settei");
    });
    act(() => {
      result.current.adjustHours(0.5);
    });
    act(() => {
      result.current.adjustHours(0.5);
    });

    expect(result.current.totalHours).toBe(1);
    expect(result.current.hourlyRate).toBe(3000);
  });

  it("includes previously entered daily hours in totalHours", () => {
    localStorage.setItem("slotcount.dailyHours.v1", JSON.stringify({ "2026-07-16": 4.5 }));
    localStorage.setItem("slotcount.baseline.v1", JSON.stringify({ hours: 10, diff: 0 }));
    const dialog = makeDialog();
    const { result } = renderHook(() => useRecordsStore(dialog));

    expect(result.current.totalHours).toBe(14.5);
  });

  it("never lets totalHours go below zero, and returns null hourlyRate at zero", () => {
    const dialog = makeDialog();
    const { result } = renderHook(() => useRecordsStore(dialog));

    act(() => {
      result.current.setBaseline({ hours: 0.25, diff: 0 });
    });
    act(() => {
      result.current.adjustHours(-1);
    });

    expect(result.current.totalHours).toBe(0);
    expect(result.current.hourlyRate).toBeNull();
  });

  it("persists adjusted hours and baseline across remounts", () => {
    const dialog = makeDialog();
    const first = renderHook(() => useRecordsStore(dialog));
    act(() => {
      first.result.current.setBaseline({ hours: 100, diff: -5000 });
    });
    act(() => {
      first.result.current.adjustHours(1.5);
    });

    const second = renderHook(() => useRecordsStore(dialog));
    expect(second.result.current.baseline).toEqual({ hours: 100, diff: -5000 });
    expect(second.result.current.addedHours).toBe(1.5);
    expect(second.result.current.totalHours).toBe(101.5);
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
