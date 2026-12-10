import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PromptModal } from "./PromptModal";

describe("PromptModal", () => {
  it("renders nothing when closed", () => {
    render(<PromptModal open={false} title="機種を追加" onSubmit={vi.fn()} onCancel={vi.fn()} />);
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

  it("shows slolab suggestions when suggest is on and fills the input when one is tapped", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<PromptModal open suggest title="機種を追加" onSubmit={onSubmit} onCancel={vi.fn()} />);

    await user.type(screen.getByRole("textbox"), "獣王");
    const list = screen.getByRole("list", { name: "すろらぼの機種名候補" });
    await user.click(within(list).getByRole("button", { name: "スマスロ 獣王" }));

    expect(screen.getByRole("textbox")).toHaveValue("スマスロ 獣王");
    expect(screen.getByRole("textbox")).toHaveFocus();
    // 候補と入力値が完全に一致したら一覧は閉じる
    expect(screen.queryByRole("list", { name: "すろらぼの機種名候補" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "OK" }));
    expect(onSubmit).toHaveBeenCalledWith("スマスロ 獣王");
  });

  it("does not update suggestions during IME composition until compositionend", () => {
    render(<PromptModal open suggest title="機種を追加" onSubmit={vi.fn()} onCancel={vi.fn()} />);
    const input = screen.getByRole("textbox");

    fireEvent.compositionStart(input);
    fireEvent.change(input, { target: { value: "獣王" } });
    expect(input).toHaveValue("獣王");
    expect(screen.queryByRole("list", { name: "すろらぼの機種名候補" })).not.toBeInTheDocument();

    fireEvent.compositionEnd(input);
    expect(screen.getByRole("list", { name: "すろらぼの機種名候補" })).toBeInTheDocument();
  });

  it("renders no suggestion list without suggest", async () => {
    const user = userEvent.setup();
    render(<PromptModal open title="カウントボタンを追加" onSubmit={vi.fn()} onCancel={vi.fn()} />);

    await user.type(screen.getByRole("textbox"), "獣王");

    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("still shows the inline error for empty input when suggest is on", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<PromptModal open suggest title="機種を追加" onSubmit={onSubmit} onCancel={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: "OK" }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText("名前を空にはできません")).toBeInTheDocument();
  });

  it("pre-fills the input with initialValue when suggest is on", () => {
    render(
      <PromptModal
        open
        suggest
        title="機種名を変更"
        initialValue="既存の名前"
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
      />,
    );
    expect(screen.getByRole("textbox")).toHaveValue("既存の名前");
  });

  it("keeps focus on the input when a suggestion is pressed", async () => {
    const user = userEvent.setup();
    render(<PromptModal open suggest title="機種を追加" onSubmit={vi.fn()} onCancel={vi.fn()} />);

    await user.type(screen.getByRole("textbox"), "獣王");
    const item = screen.getByRole("button", { name: "スマスロ 獣王" });

    // fireEventはpreventDefaultされるとfalseを返す
    expect(fireEvent.pointerDown(item)).toBe(false);
    expect(fireEvent.mouseDown(item)).toBe(false);
    expect(screen.getByRole("textbox")).toHaveFocus();
  });

  it("does not toggle the suggestion list during IME composition after picking a suggestion", async () => {
    const user = userEvent.setup();
    render(<PromptModal open suggest title="機種を追加" onSubmit={vi.fn()} onCancel={vi.fn()} />);
    const input = screen.getByRole("textbox");

    await user.type(input, "獣王");
    await user.click(screen.getByRole("button", { name: "スマスロ 獣王" }));
    expect(screen.queryByRole("list", { name: "すろらぼの機種名候補" })).not.toBeInTheDocument();

    fireEvent.compositionStart(input);
    fireEvent.change(input, { target: { value: "番長" } });
    expect(screen.queryByRole("list", { name: "すろらぼの機種名候補" })).not.toBeInTheDocument();

    fireEvent.compositionEnd(input);
    const list = screen.getByRole("list", { name: "すろらぼの機種名候補" });
    for (const button of within(list).getAllByRole("button")) {
      expect(button).toHaveTextContent("番長");
    }
  });

  it("keeps the inline error during IME composition and clears it on compositionend", async () => {
    const user = userEvent.setup();
    render(<PromptModal open suggest title="機種を追加" onSubmit={vi.fn()} onCancel={vi.fn()} />);
    const input = screen.getByRole("textbox");

    await user.click(screen.getByRole("button", { name: "OK" }));
    expect(screen.getByText("名前を空にはできません")).toBeInTheDocument();

    fireEvent.compositionStart(input);
    fireEvent.change(input, { target: { value: "じゃ" } });
    expect(screen.getByText("名前を空にはできません")).toBeInTheDocument();

    fireEvent.compositionEnd(input);
    expect(screen.queryByText("名前を空にはできません")).not.toBeInTheDocument();
  });

  it("clears the inline error on normal (non-IME) typing when suggest is on", async () => {
    const user = userEvent.setup();
    render(<PromptModal open suggest title="機種を追加" onSubmit={vi.fn()} onCancel={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: "OK" }));
    await user.type(screen.getByRole("textbox"), "a");

    expect(screen.queryByText("名前を空にはできません")).not.toBeInTheDocument();
  });
});
