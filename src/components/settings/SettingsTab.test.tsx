import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { BalanceRecord, Machine } from "../../types/domain";
import { SettingsTab } from "./SettingsTab";

const machines: Machine[] = [
  { id: "m1", name: "マイジャグラーV", buttons: [] },
  { id: "m2", name: "ハナビ", buttons: [] },
];

const records: BalanceRecord[] = [{ id: "r1", date: "2026-07-21", machineId: "m1", diff: 500 }];

beforeEach(() => {
  URL.createObjectURL = vi.fn(() => "blob:mock");
  URL.revokeObjectURL = vi.fn();
});

describe("SettingsTab", () => {
  it("lists all machines", () => {
    render(
      <SettingsTab
        machines={machines}
        records={records}
        onAddMachine={vi.fn()}
        onRenameMachine={vi.fn()}
        onDeleteMachine={vi.fn()}
        onDeleteAllData={vi.fn()}
      />,
    );

    expect(screen.getByText("マイジャグラーV")).toBeInTheDocument();
    expect(screen.getByText("ハナビ")).toBeInTheDocument();
  });

  it("calls onAddMachine when add button is clicked", async () => {
    const user = userEvent.setup();
    const onAddMachine = vi.fn();
    render(
      <SettingsTab
        machines={machines}
        records={records}
        onAddMachine={onAddMachine}
        onRenameMachine={vi.fn()}
        onDeleteMachine={vi.fn()}
        onDeleteAllData={vi.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: "＋ 機種を追加" }));
    expect(onAddMachine).toHaveBeenCalled();
  });

  it("calls onRenameMachine/onDeleteMachine with the machine id", async () => {
    const user = userEvent.setup();
    const onRenameMachine = vi.fn();
    const onDeleteMachine = vi.fn();
    render(
      <SettingsTab
        machines={machines}
        records={records}
        onAddMachine={vi.fn()}
        onRenameMachine={onRenameMachine}
        onDeleteMachine={onDeleteMachine}
        onDeleteAllData={vi.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: "マイジャグラーVの名称を変更" }));
    expect(onRenameMachine).toHaveBeenCalledWith("m1");

    await user.click(screen.getByRole("button", { name: "ハナビを削除" }));
    expect(onDeleteMachine).toHaveBeenCalledWith("m2");
  });

  it("triggers a download when exporting", async () => {
    const user = userEvent.setup();
    render(
      <SettingsTab
        machines={machines}
        records={records}
        onAddMachine={vi.fn()}
        onRenameMachine={vi.fn()}
        onDeleteMachine={vi.fn()}
        onDeleteAllData={vi.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: "データをエクスポート" }));

    expect(URL.createObjectURL).toHaveBeenCalled();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:mock");
  });

  it("calls onDeleteAllData when the delete-all button is clicked", async () => {
    const user = userEvent.setup();
    const onDeleteAllData = vi.fn();
    render(
      <SettingsTab
        machines={machines}
        records={records}
        onAddMachine={vi.fn()}
        onRenameMachine={vi.fn()}
        onDeleteMachine={vi.fn()}
        onDeleteAllData={onDeleteAllData}
      />,
    );

    await user.click(screen.getByRole("button", { name: "全データを削除" }));
    expect(onDeleteAllData).toHaveBeenCalled();
  });
});
