import type { UseDialogResult } from "../../hooks/useDialog";
import { ConfirmModal } from "./ConfirmModal";
import { PromptModal } from "./PromptModal";

type ModalHostProps = {
  dialog: UseDialogResult;
};

export function ModalHost({ dialog }: ModalHostProps) {
  const { dialogState, submitPrompt, cancelPrompt, confirmConfirm, cancelConfirm, dismissAlert } =
    dialog;

  return (
    <>
      <PromptModal
        open={dialogState?.type === "prompt"}
        title={dialogState?.type === "prompt" ? dialogState.config.title : ""}
        initialValue={dialogState?.type === "prompt" ? dialogState.config.initialValue : undefined}
        placeholder={dialogState?.type === "prompt" ? dialogState.config.placeholder : undefined}
        suggest={dialogState?.type === "prompt" ? dialogState.config.suggest : false}
        onSubmit={submitPrompt}
        onCancel={cancelPrompt}
      />
      <ConfirmModal
        open={dialogState?.type === "confirm"}
        title={dialogState?.type === "confirm" ? dialogState.config.title : ""}
        message={dialogState?.type === "confirm" ? dialogState.config.message : ""}
        danger={dialogState?.type === "confirm" ? dialogState.config.danger : false}
        onConfirm={confirmConfirm}
        onCancel={cancelConfirm}
      />
      <ConfirmModal
        open={dialogState?.type === "alert"}
        title={dialogState?.type === "alert" ? dialogState.config.title : ""}
        message={dialogState?.type === "alert" ? dialogState.config.message : ""}
        hideCancel
        onConfirm={dismissAlert}
        onCancel={dismissAlert}
      />
    </>
  );
}
