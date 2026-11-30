import { translatePure } from "../../../shared/i18nCore.ts";

export type PortConflict = { port: number; pid: number; name: string; started: string | null; addresses: string[] };

export async function preparePortCleanup(
  check: () => Promise<PortConflict[]>,
  stop: (conflict: PortConflict) => Promise<void>,
  confirm: (conflicts: PortConflict[]) => boolean | Promise<boolean>,
) {
  const current = await check();
  if (!current.length) return true;
  if (current.some((item) => !item.started)) {
    throw new Error(translatePure("error.portsAccessible"));
  }
  const identities = new Map<number, string | null>();
  for (const item of current) {
    if (identities.has(item.pid) && identities.get(item.pid) !== item.started) {
      throw new Error(translatePure("error.processIdentityChanged"));
    }
    identities.set(item.pid, item.started);
  }
  if (!await confirm(current)) return false;
  const handled = new Set<number>();
  for (const item of current) {
    if (handled.has(item.pid)) continue;
    await stop(item);
    handled.add(item.pid);
  }
  for (let attempt = 0; attempt < 4; attempt++) {
    await new Promise((resolve) => setTimeout(resolve, 400));
    if (!(await check()).length) return true;
  }
  throw new Error(translatePure("error.portsStillInUse"));
}
