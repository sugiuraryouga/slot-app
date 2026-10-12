import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { MachineBreakdownRow } from "../../lib/machineBreakdown";
import { MachineBreakdownList } from "./MachineBreakdownList";

const breakdown: MachineBreakdownRow[] = [
  {
    machineId: "m1",
    name: "マイジャグラーV",
    total: 1500,
    count: 3,
    hyenaTotal: 2000,
    setteiTotal: -500,
  },
  {
    machineId: null,
    name: "(機種未設定)",
    total: -200,
    count: 1,
    hyenaTotal: 0,
    setteiTotal: 0,
  },
];

describe("MachineBreakdownList", () => {
  it("shows an empty hint when there are no rows", () => {
    render(<MachineBreakdownList breakdown={[]} onSelect={vi.fn()} />);
    expect(screen.getByText("まだ記録がありません")).toBeInTheDocument();
  });

  it("renders the total, count, and playType breakdown for each machine", () => {
    render(<MachineBreakdownList breakdown={breakdown} onSelect={vi.fn()} />);

    expect(screen.getByText("マイジャグラーV")).toBeInTheDocument();
    expect(screen.getByText("+1,500")).toBeInTheDocument();
    expect(screen.getByText("3回")).toBeInTheDocument();
    expect(screen.getByText("ハイエナ +2,000")).toBeInTheDocument();
    expect(screen.getByText("設定狙い -500")).toBeInTheDocument();
    expect(screen.getByText("(機種未設定)")).toBeInTheDocument();
  });

  it("calls onSelect with the clicked row's data", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<MachineBreakdownList breakdown={breakdown} onSelect={onSelect} />);

    await user.click(screen.getByText("マイジャグラーV"));

    expect(onSelect).toHaveBeenCalledWith(breakdown[0]);
  });
});
