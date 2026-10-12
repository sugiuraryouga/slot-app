import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BalanceRecord, Machine } from "../../types/domain";
import { MachineDetail } from "./MachineDetail";

const machines: Machine[] = [{ id: "m1", name: "マイジャグラーV", buttons: [] }];

const records: BalanceRecord[] = [
  { id: "r1", date: "2026-07-17", machineId: "m1", diff: 1000, playType: "hyena" },
  { id: "r2", date: "2026-06-17", machineId: "m1", diff: 500, playType: "settei" },
  { id: "r3", date: "2026-01-01", machineId: "m1", diff: -200, playType: "hyena" },
  { id: "r4", date: "2025-12-31", machineId: "m1", diff: 300, playType: "settei" },
];

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 6, 17));
});

afterEach(() => {
  vi.useRealTimers();
});

describe("MachineDetail", () => {
  it("shows all records and their total by default", () => {
    render(
      <MachineDetail
        machineName="マイジャグラーV"
        records={records}
        machines={machines}
        onBack={vi.fn()}
        onDeleteRecord={vi.fn()}
      />,
    );

    expect(screen.getByRole("heading", { name: "マイジャグラーV" })).toBeInTheDocument();
    expect(screen.getByText("+1,600")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
  });

  it("filters to the current year when '今年' is selected, excluding prior years", () => {
    render(
      <MachineDetail
        machineName="マイジャグラーV"
        records={records}
        machines={machines}
        onBack={vi.fn()}
        onDeleteRecord={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "今年" }));

    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByText("+1,300")).toBeInTheDocument();
  });

  it("filters to the last month when '直近一ヶ月' is selected", () => {
    render(
      <MachineDetail
        machineName="マイジャグラーV"
        records={records}
        machines={machines}
        onBack={vi.fn()}
        onDeleteRecord={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "直近一ヶ月" }));

    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("+1,500")).toBeInTheDocument();
  });

  it("calls onBack when the back button is clicked", () => {
    const onBack = vi.fn();
    render(
      <MachineDetail
        machineName="マイジャグラーV"
        records={records}
        machines={machines}
        onBack={onBack}
        onDeleteRecord={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "機種別一覧に戻る" }));

    expect(onBack).toHaveBeenCalled();
  });
});
