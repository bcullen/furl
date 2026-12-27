// Furl's version of what every tool's page has: its export note and keyboard shortcuts.
import { buildPage, DESIGN_KEYS } from '../tool-ui/js/page.js';

const SHORTCUTS = [
  ['Click', 'Select a ribbon; drag it to move it'],
  ['Double-click', 'Add a station to the selected ribbon'],
  ['V', 'Select tool'],
  ['H', 'Hand tool: drag anywhere to move all ribbons as one (<kbd>Shift</kbd> keeps it horizontal or vertical)'],
  ['Space', 'Hold for the Hand tool; let go to go back to Select'],
  ['←↑→↓', 'Nudge the selected station or ribbon (<kbd>Shift</kbd> ×10)'],
  ['⌫', 'Delete the selected station or ribbon'],
  ['Esc', 'Back to Select, then deselect the station, then the ribbon'],
  ['Shift', 'While dragging: keep to 45° directions'],
  ['Alt', 'While dragging: snap to the 20px grid'],
  ['− +', 'See more around the canvas, or less (<kbd>0</kbd> resets)'],
  ...DESIGN_KEYS,
];

export const initPage = () => buildPage({
  tool: 'furl',
  noun: 'ribbon',
  exportNote: 'SVGs leave out hidden ribbons. A share link opens an editable copy of the whole design, including them.',
  shortcuts: SHORTCUTS,
});
