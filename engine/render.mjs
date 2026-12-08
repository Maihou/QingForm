import * as old from './render-v1.mjs';
import * as current from './render-v2.mjs';
import { validateIdentity } from './core.mjs';
import { placeLogo } from './brand.mjs';

export const { STATES, prototypes, quality, gene, palette } = old;
export function scene(id) {
  return validateIdentity(id).version === 1 ? old.scene(id) : current.composition(id);
}

export function render(id, options) {
  if (validateIdentity(id).version !== 1) return current.render(id, options);
  const artwork=old.render(id, options);
  if (options?.format!=='poster') return artwork;
  return artwork.replace(/<\/svg>$/,`${placeLogo(75,44,240,{light:old.palette(id).ink==='#f7f4ec'})}</svg>`);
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
