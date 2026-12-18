import { useCallback, useSyncExternalStore } from 'react';

/** Tiny localStorage-backed store shared between components. */
function createListStore(key: string, max = 50) {
  const listeners = new Set<() => void>();
  let cache: string[] | null = null;
  const read = (): string[] => {
    if (cache) return cache;
    try {
      cache = JSON.parse(localStorage.getItem(key) ?? '[]');
      if (!Array.isArray(cache)) cache = [];
    } catch {
      cache = [];
    }
    return cache!;
  };
  const write = (v: string[]) => {
    cache = v.slice(0, max);
    try {
      localStorage.setItem(key, JSON.stringify(cache));
    } catch {
      /* ignore */
    }
    listeners.forEach((l) => l());
  };
  const subscribe = (l: () => void) => {
    listeners.add(l);
    return () => listeners.delete(l);
  };
  return { read, write, subscribe };
}

const favs = createListStore('radkit.favorites', 100);
const recent = createListStore('radkit.recent', 8);

export function useFavorites() {
  const list = useSyncExternalStore(favs.subscribe, favs.read, () => []);
  const toggle = useCallback((id: string) => {
    const cur = favs.read();
    favs.write(cur.includes(id) ? cur.filter((x) => x !== id) : [id, ...cur]);
  }, []);
  return { list, toggle, has: (id: string) => list.includes(id) };
}

export function useRecent() {
  return useSyncExternalStore(recent.subscribe, recent.read, () => []);
}

export function pushRecent(id: string) {
  const cur = recent.read();
  if (cur[0] === id) return;
  recent.write([id, ...cur.filter((x) => x !== id)]);
}

/* Theme */
export type ThemePref = 'light' | 'dark' | 'system';
const THEME_KEY = 'radkit.theme';
export function getThemePref(): ThemePref {
  try {
    const t = localStorage.getItem(THEME_KEY);
    if (t === 'light' || t === 'dark') return t;
  } catch {
    /* ignore */
  }
  return 'system';
}
export function applyTheme(pref: ThemePref) {
  try {
    if (pref === 'system') localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, pref);
  } catch {
    /* ignore */
  }
  const dark = pref === 'dark' || (pref === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#101c23' : '#0E5E7E');
}
