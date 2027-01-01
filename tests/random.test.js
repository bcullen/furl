import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RANDOM_DEFAULTS, RANDOM_LIMITS, sanitizeRandomSettings, randomDesign, randomRibbon } from '../js/random.js';
import { SEQUENCES } from '../js/palettes.js';
import { sanitizeDesign } from '../js/state.js';
import { seeded } from '../js/geometry.js';

const between = (v, [lo, hi]) => assert.ok(v >= lo && v <= hi, `${v} is not in ${lo}–${hi}`);
const designs = (raw, opts = {}) => Array.from({ length: 40 }, (_, seed) =>
  randomDesign(1200, 1500, { rng: seeded(seed), s: sanitizeRandomSettings(raw), ...opts }));

test('randomize settings are made well-formed', () => {
  assert.deepEqual(sanitizeRandomSettings(null), RANDOM_DEFAULTS);
  const s = sanitizeRandomSettings({ over: [9, 1], coverCount: [0, 'x'], curl: 1e9, stepped: null, cover: 'yes', palette: 7 });
  assert.deepEqual(s.over, [1, 8]);
  assert.deepEqual(s.coverCount, [3, 4]);
  assert.equal(s.curl, RANDOM_LIMITS.curl[1]);
  for (const key of ['stepped', 'cover', 'palette']) assert.equal(s[key], RANDOM_DEFAULTS[key]);
});

test('random designs follow the counts, bands and steps in the settings', () => {
  for (const d of designs({ coverCount: [5, 5], coverBands: [30, 32], over: [1, 1], overBands: [3, 4], stepped: 100, steppedBands: [7, 7], steps: [50, 60], variation: [0, 10] })) {
    assert.equal(d.ribbons.length, 7);
    for (const r of d.ribbons.slice(0, 5)) between(r.bands, [30, 32]);
    between(d.ribbons[5].bands, [3, 4]);
    for (const r of d.ribbons.slice(0, 6)) between(r.variation, [0, 0.1]);
    assert.equal(d.ribbons[6].bands, 7);
    between(d.ribbons[6].steps, [0.5, 0.6]);
  }
});

test('a design always has a ribbon, and stays well-formed at the settings’ limits', () => {
  for (const d of designs({ cover: false, over: [0, 0], stepped: 0 })) assert.equal(d.ribbons.length, 1);
  const end = (i) => Object.fromEntries(Object.entries(RANDOM_LIMITS).map(([key, lim]) =>
    [key, Array.isArray(RANDOM_DEFAULTS[key]) ? [lim[i], lim[i]] : lim[i]]));
  const long = [{ name: 'Long', bg: null, colors: Array(60).fill('#123456') }];
  for (const i of [0, 1]) for (const d of designs(end(i), { sequences: long })) assert.deepEqual(sanitizeDesign(d), d);
});

test('random designs follow the color settings', () => {
  const { name, bg, colors } = SEQUENCES[1];
  for (const d of designs({ palette: name })) {
    assert.equal(d.canvas.background, bg);
    for (const r of d.ribbons) for (const c of r.colors) assert.ok(colors.includes(c));
  }
  for (const d of designs({ paletteBg: false }, { background: '#123456' })) assert.equal(d.canvas.background, '#123456');
  const sequences = [{ name: 'A', bg: null, colors: ['#aaaaaa'] }, { name: 'B', bg: null, colors: ['#bbbbbb'] }];
  const mixed = (d) => new Set(d.ribbons.flatMap((r) => r.colors)).size > 1;
  assert.ok(!designs({}, { sequences }).some(mixed));
  assert.ok(designs({ samePalette: false }, { sequences }).some(mixed));
  assert.equal(designs({}, { sequences, background: '#123456' })[0].canvas.background, '#123456');
});

test('an added ribbon follows the settings, and is never one that covers the canvas', () => {
  const s = sanitizeRandomSettings({ over: [0, 0], stepped: 0, overBands: [2, 2], coverBands: [40, 40] });
  for (let i = 0; i < 20; i++) assert.equal(randomRibbon({ canvas: { width: 1200, height: 1500 }, ribbons: [] }, { s }).bands, 2);
});
