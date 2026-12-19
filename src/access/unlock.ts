// Asks the server for the "asset pass" (an HttpOnly cookie, see api/unlock.js) that lets the browser
// download the protected part of the app: its code, the 3D body, the 3D plates and the AI models.
import { supabase } from '../lib/supabase';

const KEY = 'radkit.pass';
const DAY = 24 * 3600;

function knownExpiry(): number {
  try {
    return Number(localStorage.getItem(KEY) ?? 0) || 0;
  } catch {
    return 0;
  }
}

async function requestPass(): Promise<boolean> {
  if (!supabase) return false;
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) return false;
  try {
    const res = await fetch('/api/unlock', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      credentials: 'same-origin',
      cache: 'no-store'
    });
    if (!res.ok) {
      if (res.status === 401 || res.status === 403) localStorage.removeItem(KEY);
      return false;
    }
    const body = (await res.json()) as { exp?: number };
    if (body.exp) localStorage.setItem(KEY, String(body.exp));
    return true;
  } catch {
    return false; // offline: the files already kept on the device still work
  }
}

/**
 * Makes sure the pass is in place before the protected part loads. A pass with days left is
 * renewed in the background; otherwise this waits for it. Offline, it lets the cached app start.
 */
export async function ensureUnlocked(): Promise<void> {
  if (import.meta.env.DEV) return;
  const now = Date.now() / 1000;
  if (knownExpiry() > now + 2 * DAY) {
    void requestPass();
    return;
  }
  await requestPass();
}
