/**
 * Update notice logic, ported from Corrupt Corporate Entity (apps/web/src/game/update).
 * The build id baked into this bundle (CLIENT_VERSION) is compared with /version.json
 * on the server. When they differ, a new release is deployed and the notice is shown.
 */

import { CLIENT_VERSION } from "./buildId";

export { CLIENT_VERSION };

/** Same fallback poll interval as CCE. */
export const UPDATE_POLL_MS = 5 * 60_000;
export const VERSION_URL = "/version.json";

/** Reads the server build id from /version.json. Never uses a cached copy. */
export async function fetchServerVersion(fetchFn: typeof fetch = fetch): Promise<string | null> {
  try {
    const res = await fetchFn(VERSION_URL + "?t=" + Date.now(), {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { version?: unknown };
    return typeof data?.version === "string" && data.version ? data.version : null;
  } catch {
    return null;
  }
}

/** True when the server runs a different build than this page. Dev builds never notify. */
export function isNewVersionAvailable(clientVersion: string, serverVersion: string | null): boolean {
  return serverVersion !== null && clientVersion !== "dev" && serverVersion !== clientVersion;
}

/** Ask the browser to check /sw.js for a new service worker. */
export async function checkServiceWorkerUpdate(): Promise<void> {
  try {
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
    const reg = await navigator.serviceWorker.getRegistration();
    await reg?.update();
  } catch {
    // ignore
  }
}

/** Register the self-updating service worker (production only). */
export function registerServiceWorker(): void {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  if (process.env.NODE_ENV !== "production") return;
  const register = () => {
    navigator.serviceWorker.register("/sw.js").catch(() => undefined);
  };
  if (document.readyState === "complete") register();
  else window.addEventListener("load", register, { once: true });
}

/**
 * Restart: pull the new version and clear caches.
 * Unregister every service worker, delete every Cache Storage entry, then reload
 * from the network with a cache-busting query so a cached index.html is not reused.
 */
export async function restartForUpdate(): Promise<void> {
  try {
    if ("serviceWorker" in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.unregister().catch(() => false)));
    }
  } catch {
    // ignore
  }
  try {
    if (typeof caches !== "undefined") {
      const names = await caches.keys();
      await Promise.all(names.map((n) => caches.delete(n)));
    }
  } catch {
    // ignore
  }
  const url = new URL(window.location.href);
  url.searchParams.delete("_r");
  url.searchParams.set("_r", Date.now().toString(36));
  window.location.replace(url.toString());
}
