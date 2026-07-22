import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { BalanceRecord } from "../../types/domain";
import { RecordList } from "./RecordList";

const records: BalanceRecord[] = [
  { id: "r1", date: "2026-07-01", investment: 1000, payout: 800, diff: -200 },
  { id: "r2", date: "2026-07-17", investment: 1000, payout: 1500, diff: 500 },
  { id: "r3", date: "2026-07-10", investment: 500, payout: 500, diff: 0 },
];

describe("RecordList", () => {
  it("shows an empty hint when there are no records", () => {
    render(<RecordList records={[]} onDelete={vi.fn()} />);
    expect(screen.getByText("まだ記録がありません")).toBeInTheDocument();
  });

  it("renders records sorted by date descending regardless of insertion order", () => {
    render(<RecordList records={records} onDelete={vi.fn()} />);
    const dates = screen.getAllByText(/^2026-07-/).map((el) => el.textContent);
    expect(dates).toEqual(["2026-07-17", "2026-07-10", "2026-07-01"]);
  });

  it("calls onDelete with the record id when its delete button is clicked", async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    render(<RecordList records={records} onDelete={onDelete} />);

    await user.click(screen.getByRole("button", { name: "2026-07-17の記録を削除" }));

    expect(onDelete).toHaveBeenCalledWith("r2");
  });
});
