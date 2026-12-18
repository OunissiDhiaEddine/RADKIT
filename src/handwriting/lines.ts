import { scoreReading } from './match';
import type { OcrLine } from './ocr';

/** Line bookkeeping for the request reader: merging Tesseract's lines and choosing a reading. */

export interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** Weight of an engine's confidence against the request score when ranking readings. */
const CONF_WEIGHT = 0.8;

export interface Cluster {
  box: Box;
  /** Tesseract's readings of this line, one per layout that found it. */
  tess: { text: string; conf: number }[];
}

const h = (b: Box) => b.y1 - b.y0;

/** Same line if they overlap enough vertically and touch or nearly touch horizontally. */
function sameLine(a: Box, b: Box) {
  const vo = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
  if (vo < 0.5 * Math.min(h(a), h(b))) return false;
  const gap = Math.max(a.x0, b.x0) - Math.min(a.x1, b.x1);
  return gap < 1.5 * Math.max(h(a), h(b));
}

const union = (a: Box, b: Box): Box => ({ x0: Math.min(a.x0, b.x0), y0: Math.min(a.y0, b.y0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1) });

/** Groups one layout's line fragments (sparse mode splits lines into words) into lines. */
function joinFragments(lines: OcrLine[]): { box: Box; text: string; conf: number }[] {
  const out: { box: Box; parts: OcrLine[] }[] = [];
  for (const l of [...lines].sort((a, b) => a.bbox.x0 - b.bbox.x0)) {
    const hit = out.find((o) => sameLine(o.box, l.bbox));
    if (hit) {
      hit.box = union(hit.box, l.bbox);
      hit.parts.push(l);
    } else out.push({ box: { ...l.bbox }, parts: [l] });
  }
  return out.map((o) => {
    const len = o.parts.reduce((s, p) => s + p.text.length, 0) || 1;
    return {
      box: o.box,
      text: o.parts.map((p) => p.text).join(' '),
      conf: o.parts.reduce((s, p) => s + p.conf * p.text.length, 0) / len
    };
  });
}

export function clusterLines(passes: OcrLine[][], width: number, height: number): Cluster[] {
  const clusters: Cluster[] = [];
  for (const lines of passes) {
    const usable = lines.filter((l) => {
      const lh = l.bbox.y1 - l.bbox.y0;
      const lw = l.bbox.x1 - l.bbox.x0;
      return lh >= 10 && lh < height * 0.4 && lw >= 12 && l.text.replace(/[^\p{L}\p{N}]/gu, '').length > 0;
    });
    for (const line of joinFragments(usable)) {
      const hit = clusters.find((c) => sameLine(c.box, line.box));
      if (hit) {
        hit.box = union(hit.box, line.box);
        hit.tess.push({ text: line.text, conf: line.conf });
      } else clusters.push({ box: line.box, tess: [{ text: line.text, conf: line.conf }] });
    }
  }
  // Very wide merges (two columns read as one line) are left alone: they still read left to right.
  for (const c of clusters) c.box = { x0: Math.max(0, c.box.x0), y0: Math.max(0, c.box.y0), x1: Math.min(width, c.box.x1), y1: Math.min(height, c.box.y1) };
  return clusters.sort((a, b) => a.box.y0 + a.box.y1 - (b.box.y0 + b.box.y1));
}

/** The line box with a margin, as the model saw lines in training. */
export function pad(b: Box, w: number, hgt: number): Box {
  const lh = b.y1 - b.y0;
  return {
    x0: Math.max(0, Math.round(b.x0 - 0.35 * lh)),
    y0: Math.max(0, Math.round(b.y0 - 0.2 * lh)),
    x1: Math.min(w, Math.round(b.x1 + 0.35 * lh)),
    y1: Math.min(hgt, Math.round(b.y1 + 0.2 * lh))
  };
}

/** Picks the reading of a line: request score first, then the engine's confidence (0–1). */
export function pick(cands: { text: string; conf: number }[]): { text: string; conf: number } {
  let best = cands[0];
  let bestScore = -Infinity;
  for (const c of cands) {
    if (!c.text.trim()) continue;
    const s = scoreReading(c.text) + CONF_WEIGHT * c.conf;
    if (s > bestScore + 1e-9) ((bestScore = s), (best = c));
  }
  return best;
}

