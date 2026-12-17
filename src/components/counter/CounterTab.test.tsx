import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import slolabMachines from "../../data/slolabMachines.json";
import type { Machine } from "../../types/domain";
import { CounterTab } from "./CounterTab";

function renderCounter(machine: Machine) {
  render(
    <CounterTab
      machines={[machine]}
      currentMachine={machine}
      currentMachineId={machine.id}
      onSelectMachine={vi.fn()}
      onAddMachine={vi.fn()}
      onAddEventButton={vi.fn()}
      onRenameEventButton={vi.fn()}
      onDeleteEventButton={vi.fn()}
      session={{ rotation: "", events: {} }}
      onRotationChange={vi.fn()}
      onIncrement={vi.fn()}
      onDecrement={vi.fn()}
      onResetAll={vi.fn()}
      undoTarget={null}
      onUndo={vi.fn()}
    />,
  );
}

describe("CounterTab", () => {
  it("links the current machine to its slolab article in a new tab", () => {
    renderCounter({ id: "m1", name: "スマスロ 獣王", buttons: [] });

    const link = screen.getByRole("link", { name: "スマスロ 獣王をすろらぼで開く" });
    expect(link).toHaveTextContent("すろらぼで見る ↗");
    const expectedUrl = slolabMachines.find((e) => e.name === "スマスロ 獣王")?.url;
    expect(expectedUrl).toMatch(/^https:\/\/slolaboratory\.com\//);
    expect(link).toHaveAttribute("href", expectedUrl);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("shows no slolab link for a machine without a matching article", () => {
    renderCounter({ id: "m1", name: "存在しないテスト機種", buttons: [] });

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});
