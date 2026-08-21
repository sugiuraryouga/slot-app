import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Machine } from "../../types/domain";
import { BalanceForm } from "./BalanceForm";

const machines: Machine[] = [
  { id: "m1", name: "マイジャグラーV", buttons: [] },
  { id: "m2", name: "ハナビ", buttons: [] },
];

describe("BalanceForm", () => {
  it("submits a positive diff when '＋勝ち' is selected", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <BalanceForm
        machines={machines}
        currentMachineId="m1"
        onSelectMachine={vi.fn()}
        onAddMachine={vi.fn()}
        onSubmit={onSubmit}
      />,
    );

    await user.type(screen.getByLabelText("金額"), "1500");
    await user.click(screen.getByRole("button", { name: "記録を追加" }));

    expect(onSubmit).toHaveBeenCalledWith("m1", 1500);
  });

  it("submits a negative diff when '－負け' is selected", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <BalanceForm
        machines={machines}
        currentMachineId="m1"
        onSelectMachine={vi.fn()}
        onAddMachine={vi.fn()}
        onSubmit={onSubmit}
      />,
    );

    await user.click(screen.getByRole("button", { name: "－負け" }));
    await user.type(screen.getByLabelText("金額"), "2000");
    await user.click(screen.getByRole("button", { name: "記録を追加" }));

    expect(onSubmit).toHaveBeenCalledWith("m1", -2000);
  });

  it("calls onSelectMachine when a different machine is chosen", async () => {
    const user = userEvent.setup();
    const onSelectMachine = vi.fn();
    render(
      <BalanceForm
        machines={machines}
        currentMachineId="m1"
        onSelectMachine={onSelectMachine}
        onAddMachine={vi.fn()}
        onSubmit={vi.fn()}
      />,
    );

    await user.click(screen.getByLabelText("機種"));
    await user.click(screen.getByRole("button", { name: "ハナビ" }));

    expect(onSelectMachine).toHaveBeenCalledWith("m2");
  });

  it("calls onAddMachine when the add-machine button is clicked", async () => {
    const user = userEvent.setup();
    const onAddMachine = vi.fn();
    render(
      <BalanceForm
        machines={machines}
        currentMachineId="m1"
        onSelectMachine={vi.fn()}
        onAddMachine={onAddMachine}
        onSubmit={vi.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: "機種を追加" }));

    expect(onAddMachine).toHaveBeenCalled();
  });

  it("clears the amount after submit", async () => {
    const user = userEvent.setup();
    render(
      <BalanceForm
        machines={machines}
        currentMachineId="m1"
        onSelectMachine={vi.fn()}
        onAddMachine={vi.fn()}
        onSubmit={vi.fn()}
      />,
    );

    await user.type(screen.getByLabelText("金額"), "1000");
    await user.click(screen.getByRole("button", { name: "記録を追加" }));

    expect(screen.getByLabelText("金額")).toHaveValue(null);
  });
});
