// Random compositions. Ribbons fan out from a hub just off one edge of the canvas, where they pinch
// together, and sweep across it. A first set covers the whole canvas between them; two or three
// more curl across on top, and some designs add one that stops partway, its bands ending in steps.
// How many, and over what ranges they vary, comes from the randomize settings (RANDOM_DEFAULTS, below).
import { LIMITS, SCHEMA_VERSION } from './state.js';
import { SEQUENCES } from './palettes.js';

export const uid = () => 'r' + Math.random().toString(36).slice(2, 9);

const RAD = Math.PI / 180;
// How far along the ribbon each station is, as a share of its reach. Close together near the hub,
// where it bends most.
const STEPS = [0, 0.1, 0.27, 0.55, 1];
const round = (p) => ({ x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10 });

/** Randomize settings. Each [min, max] pair is a range picked from uniformly. */
export const RANDOM_DEFAULTS = Object.freeze({
  cover: true, // cover the canvas with a first set of ribbons
  coverCount: [3, 4],
  coverBands: [16, 24],
  over: [2, 3], // how many ribbons curl across on top
  overBands: [12, 18],
  width: 100, // how wide the ribbons on top and the stepped one spread, % of the usual
  stepped: 60, // % of designs with a ribbon that stops partway
  steppedBands: [10, 16],
  steppedVariation: [30, 60],
  steps: [15, 30], // how far apart its bands stop, % of its length
  curl: 100, // how far ribbons curl, % of the usual
  variation: [50, 90], // how uneven the bands of the other ribbons are, %
  palette: '', // a palette's name, or '' for any
  samePalette: true, // every ribbon from one palette
  paletteBg: true, // the background follows the palette
});

// Bounds and step for each numeric setting: the sanitizer and the pane share them.
export const RANDOM_LIMITS = Object.freeze({
  coverCount: [3, 8, 1], // fewer would each have to fan out too far to cover the canvas
  coverBands: [...LIMITS.bands, 1],
  over: [0, 8, 1],
  overBands: [...LIMITS.bands, 1],
  width: [25, 200, 5],
  stepped: [0, 100, 1],
  steppedBands: [...LIMITS.bands, 1],
  steppedVariation: [0, 100, 1],
  steps: [0, 100, 1],
  curl: [0, 150, 5],
  variation: [0, 100, 1],
});

const clampTo = (v, [lo, hi, step], dflt) => {
  const n = v == null || v === '' ? NaN : Number(v);
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n / step) * step)) : dflt;
};

/** Validate settings from storage or the pane; anything missing or bad takes its default. */
export function sanitizeRandomSettings(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const out = { ...RANDOM_DEFAULTS };
  for (const [key, lim] of Object.entries(RANDOM_LIMITS)) {
    const d = RANDOM_DEFAULTS[key];
    if (Array.isArray(d)) {
      const v = Array.isArray(src[key]) ? src[key] : d;
      out[key] = [clampTo(v[0], lim, d[0]), clampTo(v[1], lim, d[1])].sort((a, b) => a - b);
    } else {
      out[key] = clampTo(src[key], lim, d);
    }
  }
  for (const key of ['cover', 'samePalette', 'paletteBg']) if (typeof src[key] === 'boolean') out[key] = src[key];
  if (typeof src.palette === 'string') out.palette = src.palette.slice(0, 60);
  return out;
}

/**
 * A random design. `s` is the randomize settings, `sequences` the palettes to draw from, and
 * `background` the one to keep when the settings don't take it from the palette (or it has none).
 * `rng` can be a seeded generator, for repeatable results.
 */
export function randomDesign(width, height, {
  rng = Math.random, s = RANDOM_DEFAULTS, sequences = SEQUENCES, background,
} = {}) {
  const rand = (a, b) => a + rng() * (b - a);
  const randInt = (a, b) => Math.floor(rand(a, b + 1));
  const pick = (list) => list[Math.floor(rng() * list.length)];
  const share = ([a, b]) => Math.round(rand(a / 100, b / 100) * 100) / 100; // from a range of percentages
  const sign = () => (rng() < 0.5 ? -1 : 1);

  const short = Math.min(width, height);
  const reach = Math.hypot(width, height) * 1.7; // past the far corner, with room for the ends' slant

  // The hub, and the direction from it straight into the canvas.
  const out = rand(0.01, 0.1) * short;
  const along = rand(0.18, 0.85);
  const [hub, inward] = pick([
    [{ x: along * width, y: height + out }, -90],
    [{ x: along * width, y: -out }, 90],
    [{ x: -out, y: along * height }, 0],
    [{ x: width + out, y: along * height }, 180],
  ]);

  const named = sequences.find((p) => p.name === s.palette);
  const pool = named ? [named] : sequences;
  const palette = pick(pool);
  let at = randInt(0, palette.colors.length - 1);
  const curl = s.curl / 100;
  const spread = s.width / 100;

  /** Edges leave the hub `swirl` degrees off the angles `from` and `to` and curl round to them. */
  function ribbon(from, to, swirl, { pinch, bands, sway = 0, length = reach, steps = 0, uneven = s.variation }) {
    const { colors: loop } = s.samePalette ? palette : pick(pool);
    const start = { x: hub.x + rand(-0.01, 0.01) * short, y: hub.y + rand(-0.01, 0.01) * short };
    const edge = (angle, side) => STEPS.map((s) => {
      const turn = angle + swirl * (1 - s) ** 1.6 + sway * Math.sin(s * Math.PI * 2);
      const a = turn * RAD;
      const w = side * pinch * (1 - s) / 2; // keeps the pinch from closing to a single point
      return round({
        x: start.x + Math.cos(a) * length * s - Math.sin(a) * w,
        y: start.y + Math.sin(a) * length * s + Math.cos(a) * w,
      });
    });
    const a = edge(from, -1);
    const b = edge(to, 1);
    // Each ribbon carries on through the loop of colors a little past where the last one stopped.
    const count = Math.max(4, Math.min(loop.length, LIMITS.colors, Math.round(bands * rand(0.65, 1))));
    const colors = Array.from({ length: count }, (_, i) => loop[(at + i) % loop.length]);
    at += count + randInt(1, 3);
    return {
      id: uid(),
      stations: a.map((p, i) => ({ a: p, b: b[i] })),
      bands,
      variation: share(uneven),
      steps,
      seed: Math.floor(rng() * 0xffffffff),
      colors,
      reverse: rng() < 0.5,
    };
  }

  // Cover the canvas: neighbors overlap by more than their swirls can differ.
  const against = sign();
  const swirl = against * rand(35, 75) * curl;
  const count = randInt(...s.coverCount);
  const lo = inward - 100 - Math.max(0, swirl);
  const hi = inward + 100 - Math.min(0, swirl);
  const cuts = [lo];
  for (let i = 1; i < count; i++) cuts.push(lo + ((hi - lo) * (i + rand(-0.2, 0.2))) / count);
  cuts.push(hi);
  const cover = !s.cover ? [] : cuts.slice(0, -1).map((from, i) => ribbon(from - 9, cuts[i + 1] + 9, swirl + rand(-8, 8) * curl, {
    pinch: rand(0.01, 0.05) * short, bands: randInt(...s.coverBands),
  }));
  for (let i = cover.length - 1; i > 0; i--) {
    const j = randInt(0, i);
    [cover[i], cover[j]] = [cover[j], cover[i]];
  }

  // Curl more ribbons over them, mostly against the others' direction so they cross.
  // The first of them is wide and heads for the middle of the canvas.
  const middle = Math.atan2(height / 2 - hub.y, width / 2 - hub.x) / RAD;
  const over = Array.from({ length: randInt(...s.over) }, (_, i) => overRibbon(i));
  function overRibbon(i) {
    const mid = i === 0 ? middle + rand(-20, 20) : inward + rand(-65, 65);
    const half = (i === 0 ? rand(16, 28) : rand(9, 22)) * spread;
    return ribbon(mid - half, mid + half, -against * rand(30, 85) * curl, {
      pinch: rand(0.02, 0.08) * short, bands: randInt(...s.overBands), sway: rand(-10, 10) * curl,
    });
  }

  // End a ribbon inside the canvas, at the farthest of three random spots so it has room to spread.
  const stepped = [];
  if (rng() * 100 < s.stepped) {
    const spots = [0, 1, 2].map(() => {
      const x = rand(0.2, 0.8) * width - hub.x;
      const y = rand(0.2, 0.8) * height - hub.y;
      return { angle: Math.atan2(y, x) / RAD, length: Math.hypot(x, y) };
    });
    const { angle, length } = spots.reduce((far, s) => (s.length > far.length ? s : far));
    const half = rand(17, 27) * spread;
    stepped.push(ribbon(angle - half, angle + half, sign() * rand(20, 60) * curl, {
      pinch: rand(0.02, 0.08) * short,
      bands: randInt(...s.steppedBands),
      length: length * 1.1, // the steps bring the average end back to the spot
      steps: share(s.steps),
      uneven: s.steppedVariation,
    }));
  }

  // Settings can rule out every ribbon; a design always has one.
  if (!cover.length && !over.length && !stepped.length) over.push(overRibbon(0));

  return {
    version: SCHEMA_VERSION,
    canvas: { width, height, background: (s.paletteBg && palette.bg) || background || palette.bg || '#ffffff' },
    outline: { on: true, width: Math.max(0.5, Math.round(short * 0.0008 * 10) / 10), color: '#000000' },
    ribbons: [...cover, ...over, ...stepped],
  };
}

/**
 * One more ribbon for `design`, like those on top. `opts` is as for randomDesign, but when every
 * ribbon is to share a palette, the colors come from the one the design already uses, if it's known.
 */
export function randomRibbon({ canvas, ribbons }, { s = RANDOM_DEFAULTS, sequences = SEQUENCES } = {}) {
  const own = s.samePalette && sequences.find((p) => ribbons.some((r) => r.colors.every((c) => p.colors.includes(c))));
  return randomDesign(canvas.width, canvas.height, {
    s: { ...s, over: [1, 1] }, // the last ribbon is then never one that covers the canvas
    sequences: own ? [own] : sequences,
  }).ribbons.at(-1);
}
