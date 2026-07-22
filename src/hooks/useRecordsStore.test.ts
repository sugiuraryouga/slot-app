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

  it("adds a record with a computed diff", () => {
    const dialog = makeDialog();
    const { result } = renderHook(() => useRecordsStore(dialog));

    act(() => {
      result.current.addRecord("2026-07-17", 1000, 1500);
    });

    expect(result.current.records).toHaveLength(1);
    expect(result.current.records[0]).toMatchObject({
      date: "2026-07-17",
      investment: 1000,
      payout: 1500,
      diff: 500,
    });
    expect(result.current.total).toBe(500);
  });

  it("sums diffs across multiple records for the total", () => {
    const dialog = makeDialog();
    const { result } = renderHook(() => useRecordsStore(dialog));

    act(() => {
      result.current.addRecord("2026-07-16", 1000, 1500);
      result.current.addRecord("2026-07-17", 2000, 1000);
    });

    expect(result.current.total).toBe(-500);
  });

  it("deletes a record only when the confirm dialog resolves true", async () => {
    const dialog = makeDialog();
    const { result } = renderHook(() => useRecordsStore(dialog));

    act(() => {
      result.current.addRecord("2026-07-17", 1000, 1500);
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
});
