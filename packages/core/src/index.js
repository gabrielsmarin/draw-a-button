export { readSketch, densify, RADIUS } from './sketch.js';
export { buildSystem, flatTokens, toDTCG, toContract, toMarkdown, toCSS } from './system.js';
export * as color from './color.js';
export { checkContract, resolve } from './contract.js';

import { readSketch } from './sketch.js';
import { buildSystem } from './system.js';

/** One call: stroke points + colour → system, or null if the stroke is too small to read. */
export function sketchToButton(points, colour, opts) {
  const s = readSketch(points);
  return s && { sketch: s, ...buildSystem(s, colour, opts) };
}
