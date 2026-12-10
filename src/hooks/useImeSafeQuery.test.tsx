import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useImeSafeQuery } from "./useImeSafeQuery";

function Harness() {
  const { query, inputProps, reset } = useImeSafeQuery();
  return (
    <>
      <input aria-label="検索" {...inputProps} />
      <button type="button" onClick={() => reset("x")}>
        リセット
      </button>
      <output aria-label="query">{query}</output>
    </>
  );
}

describe("useImeSafeQuery", () => {
  it("updates the query immediately for normal (non-IME) typing", () => {
    render(<Harness />);
    fireEvent.change(screen.getByLabelText("検索"), { target: { value: "abc" } });
    expect(screen.getByLabelText("query")).toHaveTextContent("abc");
  });

  it("keeps the query unchanged while composing and applies it on compositionend", () => {
    render(<Harness />);
    const input = screen.getByLabelText("検索");

    fireEvent.compositionStart(input);
    fireEvent.change(input, { target: { value: "じゃぐ" } });
    expect(input).toHaveValue("じゃぐ");
    expect(screen.getByLabelText("query")).toHaveTextContent("");

    fireEvent.change(input, { target: { value: "ジャグ" } });
    fireEvent.compositionEnd(input);
    expect(screen.getByLabelText("query")).toHaveTextContent("ジャグ");
  });

  it("reset(initial) sets both the input value and the query, even mid-composition", () => {
    render(<Harness />);
    const input = screen.getByLabelText("検索");

    fireEvent.compositionStart(input);
    fireEvent.change(input, { target: { value: "じゃ" } });
    fireEvent.click(screen.getByRole("button", { name: "リセット" }));

    expect(input).toHaveValue("x");
    expect(screen.getByLabelText("query")).toHaveTextContent("x");

    // 変換中フラグも解除されるので、以降の通常入力は即座にqueryへ反映される
    fireEvent.change(input, { target: { value: "xy" } });
    expect(screen.getByLabelText("query")).toHaveTextContent("xy");
  });
});
