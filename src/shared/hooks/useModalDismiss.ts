import { useEffect, useRef } from "react";
import { isTauri } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { translate } from "../i18n";

export function useModalDismiss(closeModal: (() => void) | null, setError: (message: string) => void) {
  const current = useRef(closeModal);
  current.current = closeModal;

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && current.current) {
        event.preventDefault();
        event.stopPropagation();
        current.current();
      }
    }
    window.addEventListener("keydown", onKeyDown, true);
    let disposed = false;
    let unlisten: (() => void) | undefined;
    if (isTauri()) {
      void getCurrentWindow().onCloseRequested((event) => {
        if (current.current) {
          event.preventDefault();
          current.current();
        }
      }).then((stop) => {
        if (disposed) stop();
        else unlisten = stop;
      }).catch((reason) => {
        if (!disposed) setError(`${translate("error.modalDismiss")} ${String(reason)}`);
      });
    }
    return () => {
      disposed = true;
      window.removeEventListener("keydown", onKeyDown, true);
      unlisten?.();
    };
  }, [setError]);
}
