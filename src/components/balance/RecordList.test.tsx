import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { BalanceRecord, Machine } from "../../types/domain";
import { RecordList } from "./RecordList";

const machines: Machine[] = [{ id: "m1", name: "マイジャグラーV", buttons: [] }];

const records: BalanceRecord[] = [
  { id: "r1", date: "2026-07-01", investment: 1000, payout: 800, diff: -200 },
  { id: "r2", date: "2026-07-17", machineId: "m1", diff: 500, playType: "hyena" },
  { id: "r3", date: "2026-07-10", machineId: "m9", diff: 0, playType: "settei" },
];

describe("RecordList", () => {
  it("shows an empty hint when there are no records", () => {
    render(<RecordList records={[]} machines={machines} onDelete={vi.fn()} />);
    expect(screen.getByText("まだ記録がありません")).toBeInTheDocument();
  });

  it("renders records sorted by date descending regardless of insertion order", () => {
    render(<RecordList records={records} machines={machines} onDelete={vi.fn()} />);
    const dates = screen.getAllByText(/^2026-07-/).map((el) => el.textContent);
    expect(dates).toEqual(["2026-07-17", "2026-07-10", "2026-07-01"]);
  });

  it("shows the legacy investment/payout breakdown for records without machineId", () => {
    render(<RecordList records={records} machines={machines} onDelete={vi.fn()} />);
    expect(screen.getByText(/投資 1,000 \/ 回収 800/)).toBeInTheDocument();
  });

  it("shows the machine name for new-format records", () => {
    render(<RecordList records={records} machines={machines} onDelete={vi.fn()} />);
    expect(screen.getByText("マイジャグラーV")).toBeInTheDocument();
  });

  it("shows a fallback label when the machine no longer exists", () => {
    render(<RecordList records={records} machines={machines} onDelete={vi.fn()} />);
    expect(screen.getByText("(削除済み機種)")).toBeInTheDocument();
  });

  it("shows the hyena/settei/unclassified playType badge per record", () => {
    render(<RecordList records={records} machines={machines} onDelete={vi.fn()} />);
    expect(screen.getByText("ハイエナ")).toBeInTheDocument();
    expect(screen.getByText("設定狙い")).toBeInTheDocument();
    expect(screen.getByText("未分類")).toBeInTheDocument();
  });

  it("calls onDelete with the record id when its delete button is clicked", async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    render(<RecordList records={records} machines={machines} onDelete={onDelete} />);

    await user.click(screen.getByRole("button", { name: "2026-07-17の記録を削除" }));

    expect(onDelete).toHaveBeenCalledWith("r2");
  });
});
