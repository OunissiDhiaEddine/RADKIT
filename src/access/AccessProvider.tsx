import type { Session } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { supabase } from '../lib/supabase';

export type AccessStatus = 'pending' | 'approved' | 'rejected' | 'revoked';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  profession: string;
  establishment: string;
  message: string;
  lang: string;
  status: AccessStatus;
  is_admin: boolean;
  requested_at: string;
  decided_at: string | null;
  last_seen_at: string | null;
}

type Phase =
  | 'unconfigured' // backend env vars missing: locked
  | 'loading'
  | 'signed-out'
  | 'ready'; // signed in, profile known (or cached)

interface AccessCtx {
  phase: Phase;
  session: Session | null;
  profile: Profile | null;
  /** True when the profile shown comes from the offline cache. */
  stale: boolean;
  /** True for a co-worker identified by name only (anonymous account kept on this device). */
  anonymous: boolean;
  refresh: () => Promise<void>;
  /** Creates a name-only access request; the session stays on this device. */
  requestAccess: (fullName: string, lang: string) => Promise<void>;
  /** Administrator sign-in (email and password), from the hidden /admin address. */
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const Ctx = createContext<AccessCtx | null>(null);

const CACHE_KEY = 'radkit.profile';
/** An app left open counts as a new visit when it is used again after this long. */
const TOUCH_EVERY_MS = 5 * 60_000;

function readCache(userId: string): Profile | null {
  try {
    const p = JSON.parse(localStorage.getItem(CACHE_KEY) ?? 'null') as Profile | null;
    return p && p.id === userId ? p : null;
  } catch {
    return null;
  }
}
function writeCache(p: Profile | null) {
  try {
    if (p) localStorage.setItem(CACHE_KEY, JSON.stringify(p));
    else localStorage.removeItem(CACHE_KEY);
  } catch {
    /* ignore */
  }
}

export function AccessProvider({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<Phase>(supabase ? 'loading' : 'unconfigured');
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [stale, setStale] = useState(false);
  const touched = useRef<{ id: string; at: number } | null>(null);

  const loadProfile = useCallback(async (s: Session | null) => {
    if (!supabase) return;
    if (!s) {
      setProfile(null);
      writeCache(null);
      setPhase('signed-out');
      return;
    }
    // Show the last known status right away (instant start, works offline), then confirm it with the server.
    const cachedFirst = readCache(s.user.id);
    if (cachedFirst) {
      setProfile(cachedFirst);
      setStale(true);
      setPhase('ready');
      if (!navigator.onLine) return;
    }
    const { data, error } = await supabase.from('profiles').select('*').eq('id', s.user.id).maybeSingle();
    if (error || !data) {
      // Offline or backend unreachable: fall back to the last known status for this user.
      const cached = readCache(s.user.id);
      setProfile(cached);
      setStale(true);
    } else {
      setProfile(data as Profile);
      writeCache(data as Profile);
      setStale(false);
      const last = touched.current;
      const due = !last || last.id !== s.user.id || Date.now() - last.at >= TOUCH_EVERY_MS;
      if ((data as Profile).status === 'approved' && due) {
        const mark = { id: s.user.id, at: Date.now() };
        touched.current = mark;
        // supabase-js only sends the request once .then() is called (or it is awaited).
        supabase.rpc('touch_last_seen').then(({ error: touchError }) => {
          // Not recorded: let the next check try again.
          if (touchError && touched.current === mark) touched.current = null;
        });
      }
    }
    setPhase('ready');
  }, []);

  useEffect(() => {
    if (!supabase) return;
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      // Supabase advises against awaiting other Supabase calls inside this callback.
      setTimeout(() => void loadProfile(s), 0);
    });
    return () => sub.subscription.unsubscribe();
  }, [loadProfile]);

  // Re-check the status when the app comes back to the foreground or the network returns.
  useEffect(() => {
    if (!supabase) return;
    const again = () => {
      if (document.visibilityState === 'visible' && session) void loadProfile(session);
    };
    document.addEventListener('visibilitychange', again);
    window.addEventListener('online', again);
    return () => {
      document.removeEventListener('visibilitychange', again);
      window.removeEventListener('online', again);
    };
  }, [session, loadProfile]);

  const value = useMemo<AccessCtx>(() => {
    const sb = supabase;
    const need = () => {
      if (!sb) throw new Error('unconfigured');
      return sb;
    };
    return {
      phase,
      session,
      profile,
      stale,
      anonymous: !!session?.user.is_anonymous,
      refresh: () => loadProfile(session),
      async signIn(email, password) {
        const { error } = await need().auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
      },
      async requestAccess(fullName, lang) {
        const { error } = await need().auth.signInAnonymously({
          options: { data: { full_name: fullName.trim(), lang } }
        });
        if (error) throw error;
      },
      async signOut() {
        touched.current = null;
        await need().auth.signOut({ scope: 'local' });
        writeCache(null);
      }
    };
  }, [phase, session, profile, stale, loadProfile]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAccess() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useAccess outside AccessProvider');
  return c;
}
