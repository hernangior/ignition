export type CompactSelection = {
  groups: string[];
  automations: number[];
  panel: boolean;
};

export const LIBRARY_COMPACT_KEY = "ignition.compact.library";
export const PANEL_COMPACT_KEY = "ignition.compact.panel";
export const UNLINKED_GROUP_KEY = "unlinked";

export function emptyCompactSelection(): CompactSelection {
  return { groups: [], automations: [], panel: false };
}

export function workflowGroupKey(id: number) {
  return `workflow:${id}`;
}

function uniqueStrings(value: unknown) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((item): item is string => typeof item === "string" && item.length > 0))];
}

function uniqueIds(value: unknown) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((item): item is number => Number.isInteger(item) && item > 0))];
}

export function parseCompactSelection(raw: string | null): CompactSelection {
  if (!raw) return emptyCompactSelection();
  try {
    const value = JSON.parse(raw) as { groups?: unknown; automations?: unknown; panel?: unknown };
    return {
      groups: uniqueStrings(value.groups),
      automations: uniqueIds(value.automations),
      panel: value.panel === true,
    };
  } catch {
    return emptyCompactSelection();
  }
}

export function toggleKey(keys: string[], key: string) {
  return keys.includes(key) ? keys.filter((item) => item !== key) : [...keys, key];
}

export function toggleNumber(ids: number[], id: number) {
  return ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
}
