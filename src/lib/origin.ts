// Ownership and the addresses this build may run on. A copy of the built files hosted anywhere
// else shows a notice pointing to the official app instead of starting.

export const AUTHOR = 'Dhia Eddine Ounissi';
export const YEAR = 2026;
export const OFFICIAL_URL = 'https://radkit.vercel.app';

/** Where to reach the author (Settings > Contact). Empty values are not shown. */
export const AUTHOR_LINKS = {
  email: 'dhia.ounissi@etu.univ-batna2.dz',
  portfolio: 'https://ounissidhiaeddine.github.io/Portfolio/',
  github: 'https://github.com/OunissiDhiaEddine',
  facebook: 'https://web.facebook.com/dhia.unsc'
};

const HOSTS = ['radkit.vercel.app', 'localhost', '127.0.0.1', '[::1]'];
// Vercel preview deployments of this project only.
const PREVIEW = /^radkit-[a-z0-9-]+-dhia-eddine-ounissis-projects\.vercel\.app$/;

/** True when the app runs from an address its author deploys to. */
export function isOfficialHost(hostname = location.hostname): boolean {
  const extra = String(import.meta.env.VITE_ALLOWED_HOSTS ?? '')
    .split(',')
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);
  const h = hostname.toLowerCase();
  return HOSTS.includes(h) || extra.includes(h) || PREVIEW.test(h);
}

/** Replaces the page with a notice for unauthorised copies (no React, nothing else loads). */
export function showUnauthorisedCopy(root: HTMLElement) {
  document.title = 'RADKIT: copie non autorisée / unauthorised copy';
  const box = document.createElement('main');
  box.setAttribute('style', 'max-width:34rem;margin:12vh auto;padding:0 1.25rem;font:16px/1.55 system-ui,sans-serif;color:#1b2733');
  const add = (tag: string, text: string) => {
    const el = document.createElement(tag);
    el.textContent = text;
    box.append(el);
    return el;
  };
  add('h1', 'Copie non autorisée · Unauthorised copy');
  add('p', `RADKIT est une œuvre de ${AUTHOR}, tous droits réservés. Cette copie n’est pas autorisée.`);
  add('p', `RADKIT is the work of ${AUTHOR}, all rights reserved. This copy is not authorised.`);
  const p = add('p', 'Application officielle · Official app: ');
  const a = document.createElement('a');
  a.href = OFFICIAL_URL;
  a.textContent = OFFICIAL_URL.replace('https://', '');
  p.append(a);
  root.replaceChildren(box);
}
