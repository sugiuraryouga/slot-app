import { useCallback, useState } from "react";

export type PromptConfig = {
  title: string;
  initialValue?: string;
  placeholder?: string;
  // trueのとき、入力に応じてすろらぼの公式機種名を候補表示する
  suggest?: boolean;
};

export type ConfirmConfig = {
  title: string;
  message: string;
  danger?: boolean;
};

export type AlertConfig = {
  title: string;
  message: string;
};

type DialogState =
  | { type: "prompt"; config: PromptConfig; resolve: (value: string | null) => void }
  | { type: "confirm"; config: ConfirmConfig; resolve: (value: boolean) => void }
  | { type: "alert"; config: AlertConfig; resolve: () => void }
  | null;

export function useDialog() {
  const [dialogState, setDialogState] = useState<DialogState>(null);

  const openPrompt = useCallback((config: PromptConfig): Promise<string | null> => {
    return new Promise((resolve) => {
      setDialogState({ type: "prompt", config, resolve });
    });
  }, []);

  const openConfirm = useCallback((config: ConfirmConfig): Promise<boolean> => {
    return new Promise((resolve) => {
      setDialogState({ type: "confirm", config, resolve });
    });
  }, []);

  const openAlert = useCallback((config: AlertConfig): Promise<void> => {
    return new Promise((resolve) => {
      setDialogState({ type: "alert", config, resolve });
    });
  }, []);

  const submitPrompt = useCallback(
    (value: string) => {
      if (dialogState?.type === "prompt") {
        dialogState.resolve(value);
        setDialogState(null);
      }
    },
    [dialogState],
  );

  const cancelPrompt = useCallback(() => {
    if (dialogState?.type === "prompt") {
      dialogState.resolve(null);
      setDialogState(null);
    }
  }, [dialogState]);

  const confirmConfirm = useCallback(() => {
    if (dialogState?.type === "confirm") {
      dialogState.resolve(true);
      setDialogState(null);
    }
  }, [dialogState]);

  const cancelConfirm = useCallback(() => {
    if (dialogState?.type === "confirm") {
      dialogState.resolve(false);
      setDialogState(null);
    }
  }, [dialogState]);

  const dismissAlert = useCallback(() => {
    if (dialogState?.type === "alert") {
      dialogState.resolve();
      setDialogState(null);
    }
  }, [dialogState]);

  return {
    openPrompt,
    openConfirm,
    openAlert,
    dialogState,
    submitPrompt,
    cancelPrompt,
    confirmConfirm,
    cancelConfirm,
    dismissAlert,
  };
}

export type UseDialogResult = ReturnType<typeof useDialog>;
