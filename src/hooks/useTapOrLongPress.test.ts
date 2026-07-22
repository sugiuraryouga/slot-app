import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useTapOrLongPress } from "./useTapOrLongPress";

function fakeEvent() {
  return {} as React.PointerEvent;
}

describe("useTapOrLongPress", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("does not fire onLongPress before the threshold", () => {
    const onTap = vi.fn();
    const onLongPress = vi.fn();
    const { result } = renderHook(() => useTapOrLongPress({ onTap, onLongPress }));

    result.current.onPointerDown(fakeEvent());
    vi.advanceTimersByTime(499);

    expect(onLongPress).not.toHaveBeenCalled();
    expect(onTap).not.toHaveBeenCalled();
  });

  it("fires onLongPress once the threshold elapses, and not onTap", () => {
    const onTap = vi.fn();
    const onLongPress = vi.fn();
    const { result } = renderHook(() => useTapOrLongPress({ onTap, onLongPress }));

    result.current.onPointerDown(fakeEvent());
    vi.advanceTimersByTime(500);

    expect(onLongPress).toHaveBeenCalledTimes(1);
    expect(onTap).not.toHaveBeenCalled();
  });

  it("fires onTap when pointerup happens before the threshold", () => {
    const onTap = vi.fn();
    const onLongPress = vi.fn();
    const { result } = renderHook(() => useTapOrLongPress({ onTap, onLongPress }));

    result.current.onPointerDown(fakeEvent());
    vi.advanceTimersByTime(100);
    result.current.onPointerUp(fakeEvent());
    vi.advanceTimersByTime(500);

    expect(onTap).toHaveBeenCalledTimes(1);
    expect(onLongPress).not.toHaveBeenCalled();
  });

  it("fires neither callback when pointercancel happens before the threshold", () => {
    const onTap = vi.fn();
    const onLongPress = vi.fn();
    const { result } = renderHook(() => useTapOrLongPress({ onTap, onLongPress }));

    result.current.onPointerDown(fakeEvent());
    vi.advanceTimersByTime(100);
    result.current.onPointerCancel(fakeEvent());
    vi.advanceTimersByTime(500);

    expect(onTap).not.toHaveBeenCalled();
    expect(onLongPress).not.toHaveBeenCalled();
  });

  it("fires neither callback when pointerleave happens before the threshold", () => {
    const onTap = vi.fn();
    const onLongPress = vi.fn();
    const { result } = renderHook(() => useTapOrLongPress({ onTap, onLongPress }));

    result.current.onPointerDown(fakeEvent());
    vi.advanceTimersByTime(100);
    result.current.onPointerLeave(fakeEvent());
    vi.advanceTimersByTime(500);

    expect(onTap).not.toHaveBeenCalled();
    expect(onLongPress).not.toHaveBeenCalled();
  });

  it("respects a custom longPressMs", () => {
    const onTap = vi.fn();
    const onLongPress = vi.fn();
    const { result } = renderHook(() =>
      useTapOrLongPress({ onTap, onLongPress, longPressMs: 1000 }),
    );

    result.current.onPointerDown(fakeEvent());
    vi.advanceTimersByTime(500);
    expect(onLongPress).not.toHaveBeenCalled();

    vi.advanceTimersByTime(500);
    expect(onLongPress).toHaveBeenCalledTimes(1);
  });
});
