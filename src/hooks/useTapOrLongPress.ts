import { useRef } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";

const DEFAULT_LONG_PRESS_MS = 500;

type UseTapOrLongPressOptions = {
  onTap: () => void;
  onLongPress: () => void;
  longPressMs?: number;
};

type TapOrLongPressHandlers = {
  onPointerDown: (e: ReactPointerEvent) => void;
  onPointerUp: (e: ReactPointerEvent) => void;
  onPointerCancel: (e: ReactPointerEvent) => void;
  onPointerLeave: (e: ReactPointerEvent) => void;
};

export function useTapOrLongPress({
  onTap,
  onLongPress,
  longPressMs = DEFAULT_LONG_PRESS_MS,
}: UseTapOrLongPressOptions): TapOrLongPressHandlers {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressFiredRef = useRef(false);

  function clearTimer() {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  function handlePointerDown() {
    clearTimer();
    longPressFiredRef.current = false;
    timerRef.current = setTimeout(() => {
      longPressFiredRef.current = true;
      onLongPress();
      navigator.vibrate?.(15);
    }, longPressMs);
  }

  function handlePointerUp() {
    clearTimer();
    if (!longPressFiredRef.current) {
      onTap();
    }
  }

  function handlePointerCancelOrLeave() {
    clearTimer();
  }

  return {
    onPointerDown: handlePointerDown,
    onPointerUp: handlePointerUp,
    onPointerCancel: handlePointerCancelOrLeave,
    onPointerLeave: handlePointerCancelOrLeave,
  };
}
