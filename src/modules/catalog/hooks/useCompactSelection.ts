import { useEffect, useState } from "react";
import { parseCompactSelection, toggleKey, toggleNumber, type CompactSelection } from "../domain/compactView";

function readSelection(storageKey: string): CompactSelection {
  try {
    return parseCompactSelection(window.localStorage.getItem(storageKey));
  } catch {
    return parseCompactSelection(null);
  }
}

export function useCompactSelection(storageKey: string) {
  const [selection, setSelection] = useState<CompactSelection>(() => readSelection(storageKey));

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(selection));
    } catch {
      /* The choice stays in memory when storage is unavailable. */
    }
  }, [selection, storageKey]);

  function toggleGroup(key: string) {
    setSelection((current) => ({ ...current, groups: toggleKey(current.groups, key) }));
  }

  function toggleAutomation(id: number) {
    setSelection((current) => ({ ...current, automations: toggleNumber(current.automations, id) }));
  }

  function togglePanel() {
    setSelection((current) => ({ ...current, panel: !current.panel }));
  }

  function toggleLibrary() {
    setSelection((current) => ({ ...current, library: !current.library }));
  }

  return { selection, toggleGroup, toggleAutomation, togglePanel, toggleLibrary };
}
