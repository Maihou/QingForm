export const Q_GREEN = '#21b99c';
export const Q_INK = '#22342c';
const Q_PAPER = '#fffdf5';

// Original paths and anchors from docs/brand/assets/q-original.svg.
const contour = 'M-43 32C-54 7-47-17-32-27C-35-52-17-59-8-37Q-4-23 9-28C42-38 50-10 41 17L54 29Q59 43 29 47Q-25 56-43 32Z';
const originalEyes = [[-17,-9,25,29,-7,-4,8,12],[25,-3,18,22,32,1,6,9]];
const mouths = {
  smile:'M-10 27Q1 34 14 24', line:'M-10 27H13',
  o:'M-4 27a5 5 0 1 0 10 0a5 5 0 1 0-10 0',
  open:'M-10 23Q2 29 14 22Q11 39 2 37Q-8 35-10 23Z',
  hiss:'M-11 25Q3 16 15 25Q7 35-9 33Z'
};

export function drawQ({fill=Q_GREEN,ink=Q_INK,variant='full',gaze=0,lid=0,expression='smile'}={}) {
  const outline = variant === 'full' ? ` stroke="${ink}" stroke-width="2.5"` : '';
  const body = `<path class="q-body" d="${contour}" fill="${fill}"${outline}/>`;
  if (variant === 'silhouette') return body;
  if (variant === 'mark') return body+`<g class="q-eyes" fill="${Q_PAPER}"><circle cx="-17" cy="-8" r="10"/><circle cx="23" cy="-2" r="7"/></g>`;
  const blink = Math.max(.04,1-lid);
  const look = Math.max(-10,Math.min(10,gaze));
  const white = originalEyes.map(([x,y,rx,ry])=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry*blink}"/>`).join('');
  const pupils = originalEyes.map(([x,y,,,px,py,rx,ry])=>blink<.2
    ? `<path d="M${x-11} ${y}q11 4 22 0" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`
    : `<ellipse cx="${px+look}" cy="${y+(py-y)*blink}" rx="${rx}" ry="${ry*blink}"/>`).join('');
  const closed = expression==='smile'||expression==='line';
  return body+`<g class="q-face"><g class="q-eyes" fill="${Q_PAPER}">${white}</g><g class="q-pupils" fill="${ink}">${pupils}</g></g><path class="q-mouth" d="${mouths[expression]??mouths.smile}" fill="${closed?'none':ink}" stroke="${ink}" stroke-width="3.5" stroke-linecap="round"/>`;
}

export function brandIcon(options) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="124" height="124" viewBox="-62 -62 124 124">${drawQ(options)}</svg>`;
}

export function logoEye({light=false}={}) {
  const ink = light ? Q_PAPER : Q_INK;
  const eyes = light ? Q_INK : Q_PAPER;
  return `<ellipse rx="22" ry="23" fill="${ink}"/><g fill="${eyes}"><ellipse cx="-7.5" cy="-1" rx="10" ry="13"/><ellipse cx="8.5" cy="1" rx="7.5" ry="10.5"/></g>
      <g fill="${ink}"><ellipse cx="-3.7" cy="0" rx="4" ry="6.2"/><ellipse cx="11.7" cy="2" rx="3.2" ry="5.2"/></g>`;
}

export function logo({animated=false,light=false}={}) {
  const ink = light ? Q_PAPER : Q_INK;
  const motion = animated ? '<style>@media(prefers-reduced-motion:no-preference){.q-face{animation:q-blink 8s ease-in-out infinite;transform-origin:0 -7px}@keyframes q-blink{0%,89%,93%,100%{transform:scaleY(1)}91%{transform:scaleY(.08)}}}</style>' : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 428 106" role="img" aria-label="QingForm">
  ${motion}<g transform="translate(50 50) scale(.88)">${drawQ()}</g>
  <g transform="translate(112 10)">
    <g fill="none" stroke="${ink}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round">
      <path d="M1 31V67M24 67V31m0 14c0-19 29-19 29 0v22M101 32v34c0 17-18 23-32 16M123 67V14h33m-33 25h28M220 67V31m0 15c2-11 9-16 19-15M255 67V31m0 14c0-18 26-19 26 0v22m0-22c0-19 26-19 26 0v22"/>
      <ellipse cx="83" cy="48" rx="18" ry="18"/>
    </g>
    <rect x="-4.5" y="11" width="11" height="11" rx="3" fill="#ee883d" transform="rotate(45 1 16.5)"/>
    <g transform="translate(187 48)">
      ${logoEye({light})}
    </g>
  </g></svg>`;
}

export function placeLogo(x,y,width,{light=false}={}) {
  return logo({light}).replace('<svg ',`<svg x="${x}" y="${y}" width="${width}" height="${width*106/428}" `);
}
