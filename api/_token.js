// Signed "asset pass" shared by api/unlock.js (issues it) and middleware.js (checks it).
// Format: v1.<user id>.<expiry, unix seconds>.<HMAC-SHA256, base64url>. The secret is the
// RADKIT_ASSET_SECRET environment variable; without it no pass is issued or accepted (fail closed).
// Files starting with "_" in api/ are not deployed as functions.

export const COOKIE = 'radkit_pass';
export const TTL_SECONDS = 30 * 24 * 3600;

const enc = new TextEncoder();

function b64url(bytes) {
  let s = '';
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function hmac(secret, data) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64url(await crypto.subtle.sign('HMAC', key, enc.encode(data)));
}

function sameString(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function makePass(secret, userId, now = Math.floor(Date.now() / 1000)) {
  const exp = now + TTL_SECONDS;
  const body = `v1.${userId}.${exp}`;
  return { value: `${body}.${await hmac(secret, body)}`, exp };
}

export async function checkPass(secret, value, now = Math.floor(Date.now() / 1000)) {
  if (!secret || !value) return false;
  const parts = value.split('.');
  if (parts.length !== 4 || parts[0] !== 'v1') return false;
  const exp = Number(parts[2]);
  if (!Number.isFinite(exp) || exp < now) return false;
  return sameString(parts[3], await hmac(secret, parts.slice(0, 3).join('.')));
}

export function readCookie(header, name) {
  if (!header) return null;
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return null;
}
