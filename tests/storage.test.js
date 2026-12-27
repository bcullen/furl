import { test } from 'node:test';
import assert from 'node:assert/strict';

const mem = new Map();
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => mem.set(k, String(v)),
  removeItem: (k) => mem.delete(k),
};
const furl = await import('../js/storage.js');
const { createDesignStorage } = await import('../tool-ui/js/designs-storage.js');
// Mandrel's saved designs, as its js/storage.js sets them up.
const mandrel = createDesignStorage({ prefix: 'mandrel', sanitize: (d) => d, isEmpty: (d) => !d.bundles.length });

test('neither app can see or change the other’s saved designs', () => {
  mandrel.savePreset('Same name', { bundles: [] });
  furl.savePreset('Same name', { ribbons: [] });
  furl.markPristine({});
  assert.ok([...mem.keys()].filter((k) => !k.startsWith('mandrel:')).every((k) => k.startsWith('ribbons:')));
  assert.deepEqual(mandrel.listPresets(), { 'Same name': { bundles: [] } });
  furl.deletePreset('Same name');
  assert.deepEqual(mandrel.presetNames(), ['Same name']);
  assert.deepEqual(furl.presetNames(), []);
});
