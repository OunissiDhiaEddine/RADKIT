# Protection against copying

RADKIT is source-available (see [LICENSE](../LICENSE)): anyone can read the code on GitHub, but nobody may deploy or redistribute it without the author's written permission. These layers keep the 3D data and the models private and stop copies from being re-hosted.

## 0. Private assets are not in the repository

The rendered 3D plates (`public/plates`), the converted 3D body mesh (`src/three/body.bin`) and the AI model weights (`public/models`) live in a private repository (`scripts/assets.json`). `scripts/fetch-assets.mjs` downloads them before `dev` and `build`, using the `ASSETS_GITHUB_TOKEN` environment variable (a fine-grained GitHub token with read-only "Contents" access to that repository only). On Vercel the build stops if the token is missing.

After re-rendering plates or retraining a model, commit the new files to the private assets repository (same folder layout: `plates/`, `models/`, `three/body.bin`, `refs/`). Pin `ref` in `scripts/assets.json` to a commit for reproducible builds.

## 1. Only approved users can download the app

The built app is split in two:

| Part | Served from | Who can download it |
| --- | --- | --- |
| Public shell: request-access screen, admin sign-in, styles, icons, service worker | `/assets/*` (except `/assets/p/`), `/` | Anyone |
| Everything else: the incidence content, the 3D scenes and engine, the 3D body mesh, the camera and request-reader code | `/assets/p/*` | Approved users |
| Rendered 3D plates | `/plates/*` | Approved users |
| AI models | `/models/*` | Approved users |
| Real reference radiographs (third-party, freely licensed, credited in the app) | `/refs/*` | Approved users |

How it works:

1. Once a user is approved, the app calls `POST /api/unlock` with the user's Supabase session (`api/unlock.js`). The function checks the session with Supabase and reads the user's own profile. If the status is `approved`, it sets `radkit_pass`, a signed `HttpOnly`, `Secure`, `SameSite=Strict` cookie valid 30 days. The app renews it in the background on every start.
2. `middleware.js` (Vercel Routing Middleware) runs before the CDN for the paths above and answers **401** unless the cookie's HMAC signature and expiry are valid (`api/_token.js`).
3. A declined or revoked user gets no new pass, and the server clears the old one.
4. Offline use still works: after approval, `src/lib/offline.ts` copies the protected files into the service worker's caches.

`vite.config.ts` puts every lazily loaded chunk and the body mesh under `assets/p/` and writes the list to `/protected-files.json` (also protected).

**Required setting:** the Vercel environment variable `RADKIT_ASSET_SECRET` (a long random string, Production and Preview). Without it, no pass is issued and the protected files are refused for everyone (fail closed). Changing it signs everyone out of the protected files until their app renews the pass on its next start.

Generate one with `openssl rand -base64 48`.

## 2. Copies on other addresses don't start

`src/lib/origin.ts` lets the app start only on `radkit.vercel.app`, this project's Vercel previews and `localhost`. On any other address it shows an "unauthorised copy" notice with the author's name and a link to the official app. To add a custom domain later, set `VITE_ALLOWED_HOSTS=example.com` (comma-separated) in Vercel, or add it to `HOSTS` in that file.

## 3. Credit and licence

- The author's credit (© 2026 Dhia Eddine Ounissi, all rights reserved) is on every screen, in Settings > About, in the page metadata, in the browser console and in a comment at the top of every JavaScript file.
- `LICENSE` is a proprietary all-rights-reserved notice. Third-party licences are in `public/licenses.txt`, served at `/licenses.txt`.

## 4. Headers

`vercel.json` adds, on every response: no framing by other sites (`X-Frame-Options`, `frame-ancestors`), `Cross-Origin-Resource-Policy: same-origin` (other sites can't embed or hotlink the files), `nosniff`, a strict referrer policy, camera-only permissions, HSTS, and `noindex` (with `robots.txt`) so search engines don't list the app. Protected files are sent as `private` so shared proxies don't keep copies.

## 5. Repository

The code repository is public on purpose. Its history was cleaned so no commit contains the private assets.

## Limits

No web app can be made impossible to copy: an approved user's browser has to receive the files to run them. These layers stop anonymous visitors and casual re-hosting, and make the ownership clear. The 3D scene definitions (`src/three/scenes`) and the render scripts are public code, so a determined person could re-render similar plates from the CC0 base mesh; the licence forbids it. Versions published before the licence change (under GPL-3.0, before 19 December 2026) stay under that licence for anyone who already obtained them.
