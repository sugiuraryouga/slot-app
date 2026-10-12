import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Machine } from "../../types/domain";
import { MachineBar } from "./MachineBar";

const machines: Machine[] = [
  { id: "m1", name: "機種1", buttons: [] },
  { id: "m2", name: "機種2", buttons: [] },
];

describe("MachineBar", () => {
  it("lists all machines with the current one selected", () => {
    render(
      <MachineBar
        machines={machines}
        currentMachineId="m2"
        onSelect={vi.fn()}
        onAdd={vi.fn()}
        onRename={vi.fn()}
        onDelete={vi.fn()}
      />,
    );
    expect(screen.getByLabelText("機種")).toHaveTextContent("機種2");
  });

  it("calls onSelect when a different machine is chosen", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <MachineBar
        machines={machines}
        currentMachineId="m1"
        onSelect={onSelect}
        onAdd={vi.fn()}
        onRename={vi.fn()}
        onDelete={vi.fn()}
      />,
    );

    await user.click(screen.getByLabelText("機種"));
    await user.click(screen.getByRole("button", { name: "機種2" }));
    expect(onSelect).toHaveBeenCalledWith("m2");
  });

  it("calls onAdd, onRename, and onDelete for the current machine", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    const onRename = vi.fn();
    const onDelete = vi.fn();
    render(
      <MachineBar
        machines={machines}
        currentMachineId="m1"
        onSelect={vi.fn()}
        onAdd={onAdd}
        onRename={onRename}
        onDelete={onDelete}
      />,
    );

    await user.click(screen.getByRole("button", { name: "機種を追加" }));
    await user.click(screen.getByRole("button", { name: "機種名を変更" }));
    await user.click(screen.getByRole("button", { name: "機種を削除" }));

    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(onRename).toHaveBeenCalledWith("m1");
    expect(onDelete).toHaveBeenCalledWith("m1");
  });

  it("forwards the id prop to the machine select trigger", () => {
    render(
      <MachineBar
        id="recordMachine"
        machines={machines}
        currentMachineId="m1"
        onSelect={vi.fn()}
        onAdd={vi.fn()}
        onRename={vi.fn()}
        onDelete={vi.fn()}
      />,
    );
    expect(screen.getByLabelText("機種")).toHaveAttribute("id", "recordMachine");
  });
});
