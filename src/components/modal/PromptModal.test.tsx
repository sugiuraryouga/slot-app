import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PromptModal } from "./PromptModal";

describe("PromptModal", () => {
  it("renders nothing when closed", () => {
    render(
      <PromptModal open={false} title="機種を追加" onSubmit={vi.fn()} onCancel={vi.fn()} />,
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("submits the trimmed value", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<PromptModal open title="機種を追加" onSubmit={onSubmit} onCancel={vi.fn()} />);

    await user.type(screen.getByRole("textbox"), "  マイジャグラーV  ");
    await user.click(screen.getByRole("button", { name: "OK" }));

    expect(onSubmit).toHaveBeenCalledWith("マイジャグラーV");
  });

  it("shows an inline error and does not submit when the value is empty", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<PromptModal open title="機種を追加" onSubmit={onSubmit} onCancel={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: "OK" }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText("名前を空にはできません")).toBeInTheDocument();
  });

  it("shows an inline error for whitespace-only input", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<PromptModal open title="機種を追加" onSubmit={onSubmit} onCancel={vi.fn()} />);

    await user.type(screen.getByRole("textbox"), "   ");
    await user.click(screen.getByRole("button", { name: "OK" }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText("名前を空にはできません")).toBeInTheDocument();
  });

  it("calls onCancel when the cancel button is clicked", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    render(<PromptModal open title="機種を追加" onSubmit={vi.fn()} onCancel={onCancel} />);

    await user.click(screen.getByRole("button", { name: "キャンセル" }));

    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("pre-fills the input with initialValue", () => {
    render(
      <PromptModal
        open
        title="機種名を変更"
        initialValue="既存の名前"
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
      />,
    );
    expect(screen.getByRole("textbox")).toHaveValue("既存の名前");
  });
});
