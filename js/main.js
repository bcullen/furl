import * as store from './state.js';
import { DEFAULT_CANVAS } from './state.js';
import * as storage from './storage.js';
import { decodeDesign } from './share.js';
import { randomDesign } from './random.js';
import { initEditor } from './editor.js';
import { initPanels } from './panels.js';
import { initPage } from './page.js';
import { initTopbar } from './topbar.js';
import { toast } from '../tool-ui/js/output.js';
import { takeShared } from '../tool-ui/js/link.js';
import { markPristine, openShared } from '../tool-ui/js/designs.js';

storage.setErrorHandler((msg) => toast(msg, 'error'));
const onBadLink = () => toast('This share link is damaged or can’t be read', 'error');

// Before reading the link, so the top bar is there from the start.
initPage();

// Read before anything is drawn, so another design doesn't flash up first.
const shared = await takeShared(decodeDesign, onBadLink);

initTopbar();
initPanels();
initEditor();
store.subscribe(({ designChanged }) => {
  if (designChanged) storage.scheduleAutosave(store.getDesign());
});

const saved = storage.loadAutosave();
store.init(saved || randomDesign(DEFAULT_CANVAS.width, DEFAULT_CANVAS.height));
if (!saved || storage.autosaveIsPristine()) markPristine();
if (shared) openShared(shared);

// A share link pasted into a tab that already has Furl open.
window.addEventListener('hashchange', async () => {
  const d = await takeShared(decodeDesign, onBadLink);
  if (d) openShared(d);
});
