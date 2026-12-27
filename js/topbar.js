// Furl's top bar: the shared one (see tool-ui/js/topbar.js), and ⌘Z and ⇧⌘Z.
import * as store from './state.js';
import * as storage from './storage.js';
import { renderSVG } from './render.js';
import { randomDesign } from './random.js';
import { shareURL } from './share.js';
import * as topbar from '../tool-ui/js/topbar.js';

/** A new design on the same canvas; the outline and a transparent background are choices to keep. */
function randomize({ canvas, outline }) {
  const d = randomDesign(canvas.width, canvas.height);
  if (canvas.background === 'transparent') d.canvas.background = 'transparent';
  return { ...d, outline: { ...outline } };
}

function onKeyDown(e) {
  if (!(e.metaKey || e.ctrlKey) || e.altKey || e.key.toLowerCase() !== 'z') return;
  if (topbar.isTyping(e.target) || document.querySelector('dialog[open]')) return;
  e.preventDefault();
  (e.shiftKey ? store.redo : store.undo)();
}

export function initTopbar() {
  topbar.initTopbar({
    prefix: 'ribbons',
    fileName: 'furl',
    store,
    storage,
    renderSVG,
    shareURL,
    describe: (d) => `${d.ribbons.length} ribbon${d.ribbons.length === 1 ? '' : 's'}`,
    randomize,
    // Deselecting shows the canvas's settings.
    showCanvas: () => store.setUI({ ribbonId: null, stationIndex: null }),
  });
  document.addEventListener('keydown', onKeyDown);
}
