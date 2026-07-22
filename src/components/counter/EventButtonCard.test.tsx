import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EventButtonCard } from "./EventButtonCard";

function pointerEventInit(): PointerEventInit {
  return { pointerId: 1, isPrimary: true };
}

describe("EventButtonCard", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("increments on a quick tap", () => {
    const onIncrement = vi.fn();
    const onDecrement = vi.fn();
    render(
      <EventButtonCard
        id="btn1"
        name="強チェリー"
        count={0}
        onIncrement={onIncrement}
        onDecrement={onDecrement}
        onRename={vi.fn()}
        onDelete={vi.fn()}
      />,
    );

    const card = screen.getByText("強チェリー").closest(".event-btn") as HTMLElement;
    fireEvent.pointerDown(card, pointerEventInit());
    vi.advanceTimersByTime(100);
    fireEvent.pointerUp(card, pointerEventInit());

    expect(onIncrement).toHaveBeenCalledWith("btn1");
    expect(onDecrement).not.toHaveBeenCalled();
  });

  it("decrements on a long press without releasing", () => {
    const onIncrement = vi.fn();
    const onDecrement = vi.fn();
    render(
      <EventButtonCard
        id="btn1"
        name="強チェリー"
        count={3}
        onIncrement={onIncrement}
        onDecrement={onDecrement}
        onRename={vi.fn()}
        onDelete={vi.fn()}
      />,
    );

    const card = screen.getByText("強チェリー").closest(".event-btn") as HTMLElement;
    fireEvent.pointerDown(card, pointerEventInit());
    vi.advanceTimersByTime(500);

    expect(onDecrement).toHaveBeenCalledWith("btn1");
    expect(onIncrement).not.toHaveBeenCalled();
  });

  it("does not change the count when the rename icon is clicked", () => {
    const onIncrement = vi.fn();
    const onDecrement = vi.fn();
    const onRename = vi.fn();
    render(
      <EventButtonCard
        id="btn1"
        name="強チェリー"
        count={0}
        onIncrement={onIncrement}
        onDecrement={onDecrement}
        onRename={onRename}
        onDelete={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "強チェリーの名称を変更" }));

    expect(onRename).toHaveBeenCalledWith("btn1");
    expect(onIncrement).not.toHaveBeenCalled();
    expect(onDecrement).not.toHaveBeenCalled();
  });

  it("does not change the count when the delete icon is clicked", () => {
    const onIncrement = vi.fn();
    const onDelete = vi.fn();
    render(
      <EventButtonCard
        id="btn1"
        name="強チェリー"
        count={0}
        onIncrement={onIncrement}
        onDecrement={vi.fn()}
        onRename={vi.fn()}
        onDelete={onDelete}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "強チェリーを削除" }));

    expect(onDelete).toHaveBeenCalledWith("btn1");
    expect(onIncrement).not.toHaveBeenCalled();
  });

  it("renders the current count", () => {
    render(
      <EventButtonCard
        id="btn1"
        name="強チェリー"
        count={7}
        onIncrement={vi.fn()}
        onDecrement={vi.fn()}
        onRename={vi.fn()}
        onDelete={vi.fn()}
      />,
    );
    expect(screen.getByText("7")).toBeInTheDocument();
  });
});
