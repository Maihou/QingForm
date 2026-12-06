import { reportSubject } from '../engine/render.mjs';

const settings = {
  portrait: { state: 0, color: 1, x: 160, marks: '<path d="M43 58V36h24m186 104h24v-22"/>' },
  outline: { state: 0, color: 1, x: 160, marks: '' },
  focus: { state: 3, color: 1, x: 158, marks: '<path d="M48 67V45h23m178 90h23v-22M133 145h52"/>' },
  explore: { state: 7, color: 2, x: 153, marks: '<circle cx="252" cy="46" r="16" fill="currentColor" stroke="none"/><path d="m61 125 20-8m-15 22 27-11"/>' },
  observe: { state: 20, color: 2, x: 137, marks: '<circle cx="247" cy="76" r="19"/><path d="m260 91 15 17m-41-32h.1"/>' },
  adapt: { state: 34, color: 2, x: 166, marks: '<path d="M48 107h34m-17-7 17 7-17 7m167-66h24v24m-87 66h34"/>' },
  connect: { state: 18, color: 3, x: 141, marks: '<circle cx="247" cy="100" r="25" fill="currentColor" stroke="none"/><circle cx="70" cy="52" r="9" fill="currentColor" stroke="none"/><path d="M205 101h12"/>' },
  balance: { state: 6, color: 1, x: 160, marks: '<path d="M49 62h46m-46 14h32m-32 14h21M224 114a25 25 0 1 0 37-30"/>' },
  pressure: { state: 4, color: 2, x: 160, marks: '<path d="m63 57 29 23-29 23m194-46-29 23 29 23M116 131h88"/>' },
  rest: { state: 13, color: 3, x: 160, marks: '<path d="M96 135h128m8-73a16 16 0 1 0 14-23 13 13 0 0 1-14 23Z"/>' },
  quiet: { state: 2, color: 3, x: 166, marks: '<path d="M58 139h181"/><circle cx="81" cy="46" r="13"/>' }
};

// Each row follows the four authored scenarios for that archetype.
const situationScenes = {
  NR01: ['focus', 'explore', 'adapt', 'rest'],
  NR02: ['focus', 'explore', 'adapt', 'rest'],
  NR03: ['focus', 'adapt', 'connect', 'balance'],
  NR04: ['focus', 'balance', 'explore', 'rest'],
  NR05: ['explore', 'observe', 'focus', 'rest'],
  NR06: ['focus', 'explore', 'adapt', 'rest'],
  NR07: ['explore', 'rest', 'connect', 'pressure'],
  NR08: ['observe', 'explore', 'connect', 'balance'],
  NR09: ['focus', 'explore', 'rest', 'balance'],
  NR10: ['explore', 'balance', 'connect', 'focus'],
  NR11: ['observe', 'connect', 'explore', 'rest'],
  NR12: ['explore', 'adapt', 'balance', 'focus'],
  NR13: ['explore', 'adapt', 'connect', 'balance'],
  NR14: ['connect', 'rest', 'adapt', 'quiet'],
  NR15: ['connect', 'focus', 'observe', 'explore'],
  NR16: ['observe', 'connect', 'rest', 'quiet'],
  NR17: ['connect', 'pressure', 'observe', 'rest'],
  NR18: ['observe', 'balance', 'adapt', 'connect'],
  NR19: ['explore', 'pressure', 'observe', 'connect'],
  NR20: ['observe', 'adapt', 'explore', 'focus'],
  NR21: ['focus', 'explore', 'adapt', 'balance'],
  NR22: ['observe', 'adapt', 'rest', 'explore'],
  NR23: ['explore', 'connect', 'observe', 'adapt'],
  NR24: ['explore', 'pressure', 'adapt', 'focus'],
  NR25: ['quiet', 'connect', 'focus', 'rest'],
  NR26: ['pressure', 'balance', 'adapt', 'connect'],
  NR27: ['pressure', 'balance', 'focus', 'adapt'],
  NR28: ['pressure', 'adapt', 'explore', 'connect'],
  NR29: ['pressure', 'adapt', 'explore', 'rest'],
  NR30: ['pressure', 'balance', 'focus', 'rest'],
  NR31: ['explore', 'focus', 'connect', 'adapt'],
  NR32: ['explore', 'connect', 'focus', 'adapt'],
  NR33: ['explore', 'focus', 'adapt', 'rest'],
  NR34: ['focus', 'balance', 'connect', 'rest'],
  NR35: ['quiet', 'explore', 'balance', 'rest'],
  NR36: ['explore', 'balance', 'adapt', 'portrait']
};

export function readingIllustrations(identity) {
  const { palette, draw } = reportSubject(identity);
  function illustration(name) {
    const { state, color, x, marks } = settings[name];
    return `<svg class="reading-art" viewBox="0 0 320 176" width="320" height="176" aria-hidden="true" focusable="false"
      style="--art-paper:${palette.bg};--art-neutral:${palette.family === 6 ? '#202923' : '#faf9f5'};--art-accent:${palette.colors[color]}">
      <g fill="none" stroke="currentColor" stroke-width="4" opacity=".8">${marks}</g>
      <g transform="translate(${x} 87) scale(1.13)">${draw(state)}</g>
    </svg>`;
  }
  function situation(id) {
    const [,archetype,number] = /^(NR\d{2})-S([1-4])$/.exec(id) ?? [];
    return illustration(situationScenes[archetype]?.[Number(number)-1] ?? 'portrait');
  }
  return { illustration, situation };
}
