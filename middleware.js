// Vercel Routing Middleware: runs before the CDN serves the protected files.
// Without a valid asset pass (see api/unlock.js) the protected app code, the 3D body mesh,
// the rendered 3D plates and the AI models are refused, so only approved users can download them.
// The public part (sign-in screen, icons, service worker) stays reachable.
import { next } from '@vercel/functions';
import { COOKIE, checkPass, readCookie } from './api/_token.js';

export const config = {
  matcher: ['/assets/p/:path*', '/plates/:path*', '/models/:path*', '/refs/:path*', '/protected-files.json']
};

export default async function middleware(request) {
  const pass = readCookie(request.headers.get('cookie'), COOKIE);
  if (await checkPass(process.env.RADKIT_ASSET_SECRET, pass)) {
    // Kept by the browser only, never by shared caches. Hashed or versioned names never change.
    const { pathname } = new URL(request.url);
    const fixed = pathname.startsWith('/assets/p/') || pathname.startsWith('/models/');
    return next({ headers: { 'Cache-Control': fixed ? 'private, max-age=31536000, immutable' : 'private, no-cache' } });
  }
  return new Response('RADKIT: access restricted to approved users. © Dhia Eddine Ounissi.', {
    status: 401,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}
