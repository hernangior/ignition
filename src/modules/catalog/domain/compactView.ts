export type CompactSelection = {
  groups: string[];
  automations: number[];
  panel: boolean;
  library: boolean;
  version: number;
};

export const COMPACT_SELECTION_VERSION = 1;

export const LIBRARY_COMPACT_KEY = "ignition.compact.library";
export const PANEL_COMPACT_KEY = "ignition.compact.panel";
export const UNLINKED_GROUP_KEY = "unlinked";

export function emptyCompactSelection(): CompactSelection {
  return { groups: [], automations: [], panel: true, library: true, version: COMPACT_SELECTION_VERSION };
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
    const value = JSON.parse(raw) as { groups?: unknown; automations?: unknown; panel?: unknown; library?: unknown; version?: unknown };
    const groups = uniqueStrings(value.groups);
    const automations = uniqueIds(value.automations);
    if (value.version !== COMPACT_SELECTION_VERSION) {
      return { groups, automations, panel: true, library: true, version: COMPACT_SELECTION_VERSION };
    }
    return {
      groups,
      automations,
      panel: value.panel === false ? false : true,
      library: value.library === false ? false : true,
      version: COMPACT_SELECTION_VERSION,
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
