// Keeps the whole protected app usable offline. The service worker cannot precache these files
// (the server refuses them until the user is approved), so once access is granted the app copies
// them into the same caches the service worker reads from (see vite.config.ts).

interface FileList {
  app: string[];
  plates: string[];
}

async function fill(cacheName: string, urls: string[], prune: boolean): Promise<boolean> {
  const cache = await caches.open(cacheName);
  if (prune) {
    const keep = new Set(urls);
    for (const req of await cache.keys()) if (!keep.has(new URL(req.url).pathname)) await cache.delete(req);
  }
  for (const url of urls) {
    if (await cache.match(url)) continue;
    const res = await fetch(url, { credentials: 'same-origin' });
    if (res.status === 401) return false;
    if (res.ok) await cache.put(url, res);
  }
  return true;
}

export async function warmOfflineCache(): Promise<void> {
  if (import.meta.env.DEV || !('caches' in window) || !navigator.onLine) return;
  try {
    const res = await fetch('/protected-files.json', { cache: 'no-store', credentials: 'same-origin' });
    if (!res.ok) return;
    const list = (await res.json()) as FileList;
    if (await fill('radkit-app', list.app, true)) await fill('radkit-plates', list.plates, false);
  } catch {
    /* best effort */
  }
}
