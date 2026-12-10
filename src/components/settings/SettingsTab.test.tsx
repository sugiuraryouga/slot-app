import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import slolabMachines from "../../data/slolabMachines.json";
import type { BalanceRecord, Machine } from "../../types/domain";
import { SettingsTab } from "./SettingsTab";

const machines: Machine[] = [
  { id: "m1", name: "マイジャグラーV", buttons: [] },
  { id: "m2", name: "ハナビ", buttons: [] },
];

const records: BalanceRecord[] = [{ id: "r1", date: "2026-07-21", machineId: "m1", diff: 500 }];

function renderSettings(overrides: Partial<Parameters<typeof SettingsTab>[0]> = {}) {
  const props = {
    machines,
    records,
    dailyHours: {},
    baseline: { hours: 452.5, diff: 0 },
    addedHours: 0,
    onSaveBaseline: vi.fn(),
    onAddMachine: vi.fn(),
    onRenameMachine: vi.fn(),
    onDeleteMachine: vi.fn(),
    onDeleteMachines: vi.fn(),
    onDeleteAllData: vi.fn(),
    ...overrides,
  };
  render(<SettingsTab {...props} />);
  return props;
}

beforeEach(() => {
  URL.createObjectURL = vi.fn(() => "blob:mock");
  URL.revokeObjectURL = vi.fn();
});

describe("SettingsTab", () => {
  it("lists all machines", () => {
    renderSettings();

    expect(screen.getByText("マイジャグラーV")).toBeInTheDocument();
    expect(screen.getByText("ハナビ")).toBeInTheDocument();
  });

  it("calls onAddMachine when add button is clicked", async () => {
    const user = userEvent.setup();
    const onAddMachine = vi.fn();
    renderSettings({ onAddMachine });

    await user.click(screen.getByRole("button", { name: "＋ 機種を追加" }));
    expect(onAddMachine).toHaveBeenCalled();
  });

  it("calls onRenameMachine/onDeleteMachine with the machine id", async () => {
    const user = userEvent.setup();
    const onRenameMachine = vi.fn();
    const onDeleteMachine = vi.fn();
    renderSettings({ onRenameMachine, onDeleteMachine });

    await user.click(screen.getByRole("button", { name: "マイジャグラーVの名称を変更" }));
    expect(onRenameMachine).toHaveBeenCalledWith("m1");

    await user.click(screen.getByRole("button", { name: "ハナビを削除" }));
    expect(onDeleteMachine).toHaveBeenCalledWith("m2");
  });

  it("triggers a download when exporting", async () => {
    const user = userEvent.setup();
    renderSettings();

    await user.click(screen.getByRole("button", { name: "データをエクスポート" }));

    expect(URL.createObjectURL).toHaveBeenCalled();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:mock");
  });

  it("shows the current baseline and saves edited values", async () => {
    const user = userEvent.setup();
    const onSaveBaseline = vi.fn();
    renderSettings({ onSaveBaseline });

    const hoursInput = screen.getByLabelText("稼働時間");
    expect(hoursInput).toHaveValue(452.5);

    await user.clear(hoursInput);
    await user.type(hoursInput, "500");
    await user.click(screen.getByRole("button", { name: "－負け" }));
    await user.clear(screen.getByLabelText("金額"));
    await user.type(screen.getByLabelText("金額"), "120000");
    await user.click(screen.getByRole("button", { name: "初期値を保存" }));

    expect(onSaveBaseline).toHaveBeenCalledWith({ hours: 500, diff: -120000 });
    expect(screen.getByText("保存しました")).toBeInTheDocument();
  });

  it("calls onDeleteAllData when the delete-all button is clicked", async () => {
    const user = userEvent.setup();
    const onDeleteAllData = vi.fn();
    renderSettings({ onDeleteAllData });

    await user.click(screen.getByRole("button", { name: "全データを削除" }));
    expect(onDeleteAllData).toHaveBeenCalled();
  });

  it("filters the machine list by name", async () => {
    const user = userEvent.setup();
    renderSettings();

    await user.type(screen.getByPlaceholderText("機種名で検索"), "ハナビ");

    expect(screen.getByText("ハナビ")).toBeInTheDocument();
    expect(screen.queryByText("マイジャグラーV")).not.toBeInTheDocument();
  });

  it("shows an empty hint when the filter matches nothing", async () => {
    const user = userEvent.setup();
    renderSettings();

    await user.type(screen.getByPlaceholderText("機種名で検索"), "存在しない機種");

    expect(screen.getByText("該当する機種がありません")).toBeInTheDocument();
  });

  it("switches to checkbox selection mode and calls onDeleteMachines with the checked ids", async () => {
    const user = userEvent.setup();
    const onDeleteMachines = vi.fn();
    renderSettings({ onDeleteMachines });

    await user.click(screen.getByRole("button", { name: "チェックリストで削除する機種を選ぶ" }));

    // Rename/delete icon buttons are replaced by checkboxes in select mode.
    expect(screen.queryByRole("button", { name: "ハナビを削除" })).not.toBeInTheDocument();

    const checkboxes = screen.getAllByRole("checkbox");
    await user.click(checkboxes[0]);
    await user.click(checkboxes[1]);

    await user.click(screen.getByRole("button", { name: "選択した機種を削除(2件)" }));

    expect(onDeleteMachines).toHaveBeenCalledWith(["m1", "m2"]);
  });

  it("disables the bulk-delete button until at least one machine is checked", async () => {
    const user = userEvent.setup();
    renderSettings();

    await user.click(screen.getByRole("button", { name: "チェックリストで削除する機種を選ぶ" }));

    expect(screen.getByRole("button", { name: "選択した機種を削除(0件)" })).toBeDisabled();
  });

  it("exits selection mode without deleting when cancelled", async () => {
    const user = userEvent.setup();
    const onDeleteMachines = vi.fn();
    renderSettings({ onDeleteMachines });

    await user.click(screen.getByRole("button", { name: "チェックリストで削除する機種を選ぶ" }));
    await user.click(screen.getAllByRole("checkbox")[0]);
    await user.click(screen.getByRole("button", { name: "キャンセル" }));

    expect(onDeleteMachines).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "ハナビを削除" })).toBeInTheDocument();
  });

  it("shows a slolab link only for machines that match a slolab article", () => {
    renderSettings();

    const link = screen.getByRole("link", { name: "ハナビをすろらぼで開く" });
    expect(link).toHaveAttribute(
      "href",
      slolabMachines.find((e) => e.name === "スマスロ ハナビ")?.url,
    );
    expect(link.getAttribute("href")).toMatch(/^https:\/\/slolaboratory\.com\//);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(
      screen.queryByRole("link", { name: "マイジャグラーVをすろらぼで開く" }),
    ).not.toBeInTheDocument();
  });

  it("hides slolab links in selection mode", async () => {
    const user = userEvent.setup();
    renderSettings();

    await user.click(screen.getByRole("button", { name: "チェックリストで削除する機種を選ぶ" }));

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});
