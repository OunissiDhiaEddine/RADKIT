// Gives an approved RADKIT user an "asset pass": a signed, HttpOnly cookie that middleware.js
// requires before it serves the protected app code, the 3D body mesh, the 3D plates and the AI models.
// The app calls this with the user's Supabase access token. The token is checked with Supabase,
// and the user's own profile is read through the database rules (a user can read only their row).
import { COOKIE, TTL_SECONDS, makePass } from './_token.js';

const clear = `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict`;

function deny(status, reason) {
  return Response.json({ ok: false, reason }, { status, headers: { 'Set-Cookie': clear, 'Cache-Control': 'no-store' } });
}

export async function POST(request) {
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  const secret = process.env.RADKIT_ASSET_SECRET;
  if (!url || !key || !secret) return deny(500, 'not configured');

  // Only the app itself may ask (blocks other sites from minting passes through a visitor's browser).
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return deny(403, 'origin');

  const auth = request.headers.get('authorization') ?? '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!token) return deny(401, 'no token');

  const userRes = await fetch(`${url}/auth/v1/user`, { headers: { apikey: key, Authorization: `Bearer ${token}` } });
  if (!userRes.ok) return deny(401, 'invalid session');
  const user = await userRes.json();
  if (!user?.id) return deny(401, 'invalid session');

  const profRes = await fetch(`${url}/rest/v1/profiles?select=status&id=eq.${encodeURIComponent(user.id)}`, {
    headers: { apikey: key, Authorization: `Bearer ${token}`, Accept: 'application/json' }
  });
  if (!profRes.ok) return deny(502, 'profile lookup failed');
  const rows = await profRes.json();
  if (rows?.[0]?.status !== 'approved') return deny(403, 'not approved');

  const pass = await makePass(secret, user.id);
  return Response.json(
    { ok: true, exp: pass.exp },
    {
      headers: {
        'Set-Cookie': `${COOKIE}=${pass.value}; Path=/; Max-Age=${TTL_SECONDS}; HttpOnly; Secure; SameSite=Strict`,
        'Cache-Control': 'no-store'
      }
    }
  );
}
