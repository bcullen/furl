// Furl's saved designs in localStorage, apart from Mandrel's. (Saved palettes are shared.) The keys say
// `ribbons`, the app's first name, so that designs saved under it still open.
import { createDesignStorage, readJSON, writeJSON } from '../tool-ui/js/designs-storage.js';
import { sanitizeDesign } from './state.js';
import { sanitizeRandomSettings } from './random.js';

export { setErrorHandler } from '../tool-ui/js/designs-storage.js';

export const {
  loadAutosave, markPristine, autosaveIsPristine, scheduleAutosave,
  listPresets, presetNames, savePreset, loadPreset, deletePreset, renamePreset,
} = createDesignStorage({ prefix: 'ribbons', sanitize: sanitizeDesign, isEmpty: (d) => !d.ribbons.length });

// Randomize settings (see RANDOM_DEFAULTS in random.js).
const RANDOM_KEY = 'ribbons:random';

export const loadRandomSettings = () => sanitizeRandomSettings(readJSON(RANDOM_KEY));
export const saveRandomSettings = (s) => writeJSON(RANDOM_KEY, s);
