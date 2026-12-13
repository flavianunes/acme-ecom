import type { StateStorage } from "zustand/middleware";

/**
 * localStorage that never throws. Opening it can fail (blocked storage),
 * and so can a write (full quota). After the first failure every read and
 * write goes to an in-memory copy for the rest of the session, and
 * `onFailure` runs once so the UI can say the bag won't survive a reload.
 */
export function createSafeStorage(
  getStorage: () => Storage,
  onFailure: () => void,
): StateStorage {
  const memory = new Map<string, string>();
  let failed = false;

  function fail() {
    if (failed) return;
    failed = true;
    onFailure();
  }

  return {
    getItem: (name) => {
      if (!failed) {
        try {
          return getStorage().getItem(name);
        } catch {
          fail();
        }
      }
      return memory.get(name) ?? null;
    },
    setItem: (name, value) => {
      memory.set(name, value);
      if (failed) return;
      try {
        getStorage().setItem(name, value);
      } catch {
        fail();
      }
    },
    removeItem: (name) => {
      memory.delete(name);
      if (failed) return;
      try {
        getStorage().removeItem(name);
      } catch {
        fail();
      }
    },
  };
}
