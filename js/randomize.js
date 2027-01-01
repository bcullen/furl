// The randomize settings pane: the settings button beside Randomize all opens it. Its groups set the
// ranges and chances Randomize all uses (and Add a ribbon and Randomize this ribbon, where they
// apply). Settings are kept in this browser. Mandrel has a pane like it.
import { RANDOM_DEFAULTS, RANDOM_LIMITS, sanitizeRandomSettings } from './random.js';
import { SEQUENCES, thereAndBack } from './palettes.js';
import * as storage from './storage.js';
import { $ } from '../tool-ui/js/dom.js';
import { icon } from '../tool-ui/js/icons.js';
import { withSaved } from '../tool-ui/js/palette-grid.js';

let settings = storage.loadRandomSettings();

// Built-in palettes are loops already.
const allPalettes = () => withSaved(SEQUENCES).map((p) => (p.saved ? { ...p, colors: thereAndBack(p.colors) } : p));

/** The current randomize settings and the palettes they may draw from, for random.js. */
export const randomOptions = () => ({ s: settings, sequences: allPalettes() });

const CHEV = icon('chevron', 'chev');

// The pane's groups: [id, name, controls]. A control is [kind, key, label, extra]: range (a min–max
// pair), slider (one number), check, or palette (a select).
const GROUPS = [
  ['cover', 'Background ribbons', [
    ['check', 'cover', 'Cover the canvas', { title: 'Start with a set of wide ribbons that hides the background' }],
    ['range', 'coverCount', 'Ribbons'],
    ['range', 'coverBands', 'Bands'],
  ]],
  ['over', 'Ribbons on top', [
    ['range', 'over', 'Ribbons'],
    ['range', 'overBands', 'Bands'],
  ]],
  ['stepped', 'Stepped ribbon', [
    ['slider', 'stepped', 'Chance of one', { title: 'How often a design gets a ribbon that stops inside the canvas, its bands ending in steps' }],
    ['range', 'steppedBands', 'Bands'],
    ['range', 'steppedVariation', 'Width variation', { unit: '%' }],
    ['range', 'steps', 'Stepped end', { unit: '%', title: 'How far apart the bands stop at the ribbon’s end' }],
  ]],
  ['shape', 'Shape', [
    ['slider', 'curl', 'Curl', { title: 'How far ribbons curl on their way out; 0 makes them straight' }],
    ['slider', 'width', 'Ribbon width', { title: 'How wide the ribbons on top and the stepped one are' }],
    ['range', 'variation', 'Band width variation', { unit: '%', title: 'How uneven the bands are, except in the stepped ribbon' }],
  ]],
  ['colors', 'Colors', [
    ['palette', 'palette', 'Palette'],
    ['check', 'samePalette', 'One palette for every ribbon'],
    ['check', 'paletteBg', 'Use the palette’s background', { title: 'Otherwise the current background is kept. A transparent one always is.' }],
  ]],
];

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function controlHTML([kind, key, label, extra = {}]) {
  const title = extra.title ? ` title="${esc(extra.title)}"` : '';
  const id = `rnd-${key}`;
  if (kind === 'range') {
    const [lo, hi, step] = RANDOM_LIMITS[key];
    const attrs = `type="number" min="${lo}" max="${hi}" step="${step}"`;
    return `<div class="rnd-range" data-key="${key}"${title}>
      <span class="label">${esc(label)}${extra.unit ? ` <span class="muted">${esc(extra.unit)}</span>` : ''}</span>
      <span class="row center tight-gap">
        <input ${attrs} class="num" data-end="0" aria-label="${esc(label)} minimum">
        <span class="muted" aria-hidden="true">–</span>
        <input ${attrs} class="num" data-end="1" aria-label="${esc(label)} maximum">
      </span>
    </div>`;
  }
  if (kind === 'slider') {
    const [lo, hi, step] = RANDOM_LIMITS[key];
    const attrs = `min="${lo}" max="${hi}" step="${step}"`;
    return `<div class="slider" data-key="${key}"${title}>
      <label for="${id}">${esc(label)} <span class="muted">%</span></label>
      <input id="${id}-num" class="num" type="number" ${attrs} aria-label="${esc(label)} percent">
      <input id="${id}" type="range" ${attrs}>
    </div>`;
  }
  if (kind === 'check') {
    return `<label class="check"${title}><input type="checkbox" data-key="${key}"> ${esc(label)}</label>`;
  }
  return `<label class="field">${esc(label)}<select id="${id}" data-key="${key}"></select></label>`;
}

function buildPane(pane) {
  pane.innerHTML = `<div class="rnd-head"><h2>Randomize settings</h2>
      <button type="button" class="mini" id="rnd-close" title="Close" aria-label="Close">${icon('close')}</button>
    </div>
    <div class="rnd-body">${GROUPS.map(([id, name, controls]) => `
      <details class="grp" id="rgrp-${id}" open>
        <summary>${CHEV}${esc(name)}</summary>
        <div class="grp-body">${controls.map(controlHTML).join('')}</div>
      </details>`).join('')}
    </div>
    <div class="rnd-foot">
      <button type="button" class="btn" id="rnd-reset" title="Put every randomize setting back to its default">Reset</button>
      <button type="button" class="btn primary" id="rnd-go">Randomize all</button>
    </div>`;
}

function syncPalettes() {
  const sel = $('rnd-palette');
  const names = allPalettes().map((p) => p.name);
  const sig = names.join('\n');
  if (sel.dataset.sig !== sig) {
    sel.dataset.sig = sig;
    sel.innerHTML = `<option value="">Any palette</option>${names.map((n) => `<option value="${esc(n)}">${esc(n)}</option>`).join('')}`;
  }
  // A saved palette that has since been deleted reads as Any.
  sel.value = names.includes(settings.palette) ? settings.palette : '';
}

/** Show the settings in the pane's controls. */
function syncPane(pane) {
  for (const el of pane.querySelectorAll('.rnd-range')) {
    const v = settings[el.dataset.key];
    for (const input of el.querySelectorAll('input')) input.value = v[input.dataset.end];
  }
  for (const el of pane.querySelectorAll('.slider[data-key]')) {
    const v = settings[el.dataset.key];
    for (const input of el.querySelectorAll('input')) input.value = v;
  }
  for (const el of pane.querySelectorAll('input[type="checkbox"][data-key]')) el.checked = settings[el.dataset.key];
  syncPalettes();
  // Dim what has no effect with the other settings as they are.
  const dim = (keys, off) => {
    for (const key of keys) pane.querySelector(`.rnd-range[data-key="${key}"]`).classList.toggle('off', off);
  };
  dim(['coverCount', 'coverBands'], !settings.cover);
  dim(['steppedBands', 'steppedVariation', 'steps'], settings.stepped === 0);
}

function set(pane, patch) {
  settings = sanitizeRandomSettings({ ...settings, ...patch });
  storage.saveRandomSettings(settings);
  syncPane(pane);
}

function bindPane(pane) {
  pane.addEventListener('change', (e) => {
    const t = e.target;
    const range = t.closest('.rnd-range');
    if (range) {
      const key = range.dataset.key;
      const n = Number(t.value);
      if (t.value.trim() === '' || !Number.isFinite(n)) { syncPane(pane); return; }
      // Moving one end past the other drags the other along.
      const end = Number(t.dataset.end);
      const v = settings[key].slice();
      v[end] = n;
      if (v[0] > v[1]) v[1 - end] = n;
      set(pane, { [key]: v });
    } else if (t.matches('input[type="checkbox"][data-key]')) {
      set(pane, { [t.dataset.key]: t.checked });
    } else if (t.matches('select[data-key]')) {
      set(pane, { [t.dataset.key]: t.value });
    } else if (t.matches('.slider input[type="number"]')) {
      if (t.value.trim() === '') { syncPane(pane); return; }
      set(pane, { [t.closest('.slider').dataset.key]: Number(t.value) });
    }
  });
  pane.addEventListener('input', (e) => {
    const t = e.target;
    if (t.matches('.slider input[type="range"]')) set(pane, { [t.closest('.slider').dataset.key]: Number(t.value) });
  });
  $('rnd-reset').addEventListener('click', () => set(pane, RANDOM_DEFAULTS));
  $('rnd-go').addEventListener('click', () => $('randomize-all').click());
}

export function initRandomizePane() {
  const btn = $('random-settings-btn');
  const pane = $('random-pane');
  buildPane(pane);
  bindPane(pane);

  const open = (show) => {
    if (show) syncPane(pane);
    pane.hidden = !show;
    btn.setAttribute('aria-expanded', String(show));
    btn.classList.toggle('on', show);
  };
  btn.addEventListener('click', () => open(pane.hidden));
  $('rnd-close').addEventListener('click', () => { open(false); btn.focus(); });
  pane.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    e.stopPropagation();
    open(false);
    btn.focus();
  });
  // A click elsewhere closes it, except on Randomize all or its save dialog, so you can tweak a
  // setting, randomize, and tweak again.
  document.addEventListener('pointerdown', (e) => {
    if (pane.hidden) return;
    const t = e.target;
    if (pane.contains(t) || btn.contains(t) || $('randomize-all').contains(t) || t.closest?.('dialog')) return;
    open(false);
  });
}
