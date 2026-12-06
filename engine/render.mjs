import * as old from './render-v1.mjs';
import * as current from './render-v2.mjs';
import { validateIdentity } from './core.mjs';

export const { STATES, prototypes, quality, gene, palette } = old;
export function scene(id) {
  return validateIdentity(id).version === 1 ? old.scene(id) : current.composition(id);
}

export function render(id, options) {
  return validateIdentity(id).version === 1 ? old.render(id, options) : current.render(id, options);
}

export function reportSubject(id) {
  const source = scene(id);
  const renderer = id.version === 1 ? old : current;
  return { palette: source.p, draw: (state = 0) => renderer.drawSubject(source, state) };
}

export function meeting(ids, options) {
  if (!Array.isArray(ids) || ids.length < 2 || ids.length > 6) throw Error('支持 2–6 个形状');
  return ids.every(id => validateIdentity(id).version === 1) && !options
    ? old.meeting(ids)
    : current.meeting(ids, options);
}
