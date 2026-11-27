import { useCallback, useEffect, useRef, useState } from "react";
import type { Confirmation } from "../components/ConfirmDialog";

export function useConfirmation() {
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const pending = useRef<((confirmed: boolean) => void) | null>(null);

  const respond = useCallback((confirmed: boolean) => {
    const resolve = pending.current;
    pending.current = null;
    setConfirmation(null);
    resolve?.(confirmed);
  }, []);

  const confirm = useCallback((details: Confirmation): Promise<boolean> => {
    if (pending.current) return Promise.resolve(false);
    return new Promise((resolve) => {
      pending.current = resolve;
      setConfirmation(details);
    });
  }, []);

  useEffect(() => () => {
    pending.current?.(false);
    pending.current = null;
  }, []);

  return { confirmation, confirm, respond };
}
