import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Machine } from "../../types/domain";
import { BalanceForm } from "./BalanceForm";

const machines: Machine[] = [
  { id: "m1", name: "マイジャグラーV", buttons: [] },
  { id: "m2", name: "ハナビ", buttons: [] },
];

function renderForm(overrides: Partial<Parameters<typeof BalanceForm>[0]> = {}) {
  const props = {
    machines,
    currentMachineId: "m1",
    onSelectMachine: vi.fn(),
    onAddMachine: vi.fn(),
    onRenameMachine: vi.fn(),
    onDeleteMachine: vi.fn(),
    onSubmit: vi.fn(),
    ...overrides,
  };
  render(<BalanceForm {...props} />);
  return props;
}

describe("BalanceForm", () => {
  it("submits a positive diff with the default playType when '＋勝ち' is selected", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    renderForm({ onSubmit });

    await user.type(screen.getByLabelText("金額"), "1500");
    await user.click(screen.getByRole("button", { name: "記録を追加" }));

    expect(onSubmit).toHaveBeenCalledWith("m1", 1500, "hyena");
  });

  it("submits a negative diff when '－負け' is selected", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    renderForm({ onSubmit });

    await user.click(screen.getByRole("button", { name: "－負け" }));
    await user.type(screen.getByLabelText("金額"), "2000");
    await user.click(screen.getByRole("button", { name: "記録を追加" }));

    expect(onSubmit).toHaveBeenCalledWith("m1", -2000, "hyena");
  });

  it("submits with playType 'settei' when '設定狙い' is selected", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    renderForm({ onSubmit });

    await user.click(screen.getByRole("button", { name: "設定狙い" }));
    await user.type(screen.getByLabelText("金額"), "1000");
    await user.click(screen.getByRole("button", { name: "記録を追加" }));

    expect(onSubmit).toHaveBeenCalledWith("m1", 1000, "settei");
  });

  it("calls onSelectMachine when a different machine is chosen", async () => {
    const user = userEvent.setup();
    const onSelectMachine = vi.fn();
    renderForm({ onSelectMachine });

    await user.click(screen.getByLabelText("機種"));
    await user.click(screen.getByRole("button", { name: "ハナビ" }));

    expect(onSelectMachine).toHaveBeenCalledWith("m2");
  });

  it("calls onAddMachine when the add-machine button is clicked", async () => {
    const user = userEvent.setup();
    const onAddMachine = vi.fn();
    renderForm({ onAddMachine });

    await user.click(screen.getByRole("button", { name: "機種を追加" }));

    expect(onAddMachine).toHaveBeenCalled();
  });

  it("calls onRenameMachine and onDeleteMachine for the current machine", async () => {
    const user = userEvent.setup();
    const onRenameMachine = vi.fn();
    const onDeleteMachine = vi.fn();
    renderForm({ onRenameMachine, onDeleteMachine });

    await user.click(screen.getByRole("button", { name: "機種名を変更" }));
    await user.click(screen.getByRole("button", { name: "機種を削除" }));

    expect(onRenameMachine).toHaveBeenCalledWith("m1");
    expect(onDeleteMachine).toHaveBeenCalledWith("m1");
  });

  it("clears the amount after submit", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText("金額"), "1000");
    await user.click(screen.getByRole("button", { name: "記録を追加" }));

    expect(screen.getByLabelText("金額")).toHaveValue(null);
  });
});
