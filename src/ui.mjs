import { drawQ, logoEye } from '../engine/brand.mjs';

export const e = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);

const glyphs={
  arrow:'M4 12h15m-6-6 6 6-6 6', back:'M20 12H5m6 6-6-6 6-6', down:'M12 5v14m-6-6 6 6 6-6',
  download:'M12 3v12m-4-4 4 4 4-4M5 15v5h14v-5', link:'M10 13a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-2 2m3 5a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l2-2',
  copy:'M8 8h11v12H8zM16 8V4H4v12h4', close:'m6 6 12 12M18 6 6 18',
  box:'M4 7h16v13H4zM3 4h18v3H3zM10 11h4', star:'M12 2c1.3 6 4 8.7 10 10-6 1.3-8.7 4-10 10-1.3-6-4-8.7-10-10C8 10.7 10.7 8 12 2Z',
  play:'M8 5l11 7-11 7z', pause:'M9 5v14m6-14v14', rotate:'M4 11a8 8 0 1 1 2 7M4 5v6h6', check:'m5 12 4 4 10-10'
};
export const icon=name=>`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${glyphs[name]}"/></svg>`;
export const button=(label,action,{kind='outline',glyph='',tail=false,disabled=false,extra=''}={})=>`<button class="btn btn-${kind}" type="button" data-action="${action}" ${disabled?'disabled':''} ${extra}>${glyph&&!tail?icon(glyph):''}<span>${label}</span>${glyph&&tail?icon(glyph):''}</button>`;
export const svgImageSource=svg=>'data:image/svg+xml,'+encodeURIComponent(svg);
export const img=(svg,alt='',extra='')=>`<img src="${svgImageSource(svg)}" alt="${e(alt)}" ${extra}>`;

export const heroEye=()=>`<svg class="hero-eye" viewBox="-23 -24 46 48" aria-hidden="true" focusable="false">${logoEye()}</svg>`;

export function heroArt() {
  return `<svg viewBox="0 0 610 570" aria-hidden="true">
    <g fill="none" stroke="currentColor" stroke-width="2">
      <path opacity=".13" d="M75 50v460m53-460v460m53-460v460m53-460v460m53-460v460m53-460v460m53-460v460m53-460v460m53-460v460m53-460v460M49 76h513M49 130h513M49 184h513M49 238h513M49 292h513M49 346h513M49 400h513M49 454h513"/>
      <path d="M76 49v461M48 476h520M68 76h16m-16 54h16m-16 54h16m-16 54h16m-16 54h16m-16 54h16m-16 54h16m-16 54h16M131 469v14m54-14v14m54-14v14m54-14v14m54-14v14m54-14v14m54-14v14m54-14v14"/>
    </g>
    <path fill="#f58439" d="M139 298a103 103 0 1 1 206 0v84H139Z"/>
    <path d="M328 474c-42-76-34-297 45-320 73-21 123 83 142 163 10 44 12 85 8 109" fill="none" stroke="currentColor" stroke-width="3"/>
    <path fill="#c9afe8" d="m219 285 60-78 171-25v218l-74 79H244V356h-25z"/>
    <path d="m450 182-106 126H219m125 0v171" fill="none" stroke="currentColor" stroke-width="2"/>
    <path d="M410 474v-42h41v-37h41v-36h41v-39h37v101" fill="none" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="498" cy="98" r="16" fill="none" stroke="#fffdf5" stroke-width="2.5"/><circle cx="537" cy="60" r="10" fill="#fffdf5"/>
    <path fill="#fffdf5" d="M513 242q3 14 17 17-14 3-17 17-3-14-17-17 14-3 17-17Z"/>
  </svg>`;
}

const quizPhases=[
  {caption:'你看起来很有形状。',gaze:-2,tilt:-6,expression:'smile',pieces:[152,42,52,118,186,111]},
  {caption:'好像有点头绪了。',gaze:6,tilt:6,expression:'o',pieces:[167,53,66,117,180,112]},
  {caption:'零件开始碰头了。',gaze:-6,tilt:-8,expression:'line',pieces:[154,46,66,114,181,111]},
  {caption:'差一点就拼起来了。',gaze:3,tilt:5,expression:'open',pieces:[153,47,65,105,174,100]},
  {caption:'零件到齐了。',gaze:0,tilt:0,expression:'smile',pieces:[150,46,65,101,172,88]}
];

export function quizProgress(count) {
  const stage=Math.min(Math.floor(count/6),quizPhases.length-1);
  const {caption,gaze,tilt,expression,pieces:[ox,oy,tx,ty,sx,sy]}=quizPhases[stage];
  const art=`<svg viewBox="0 0 240 170" aria-hidden="true">
    ${stage>=3?'<ellipse class="quiz-orbit" cx="120" cy="87" rx="84" ry="46" transform="rotate(-19 120 87)"/>':''}
    ${stage>=1?`<g transform="translate(${tx} ${ty}) rotate(-18)"><path class="quiz-piece quiz-piece-lilac" d="M-21 15 0-20l23 35Z"/></g>`:''}
    <g transform="translate(${ox} ${oy})"><circle class="quiz-piece quiz-piece-orange" r="${stage>=3?22:17}"/></g>
    <g transform="translate(117 86)"><g class="quiz-q-float"><g transform="rotate(${tilt}) scale(.93)">${drawQ({gaze,expression})}</g></g></g>
    ${stage>=2?`<g transform="translate(${sx} ${sy})"><path class="quiz-piece quiz-piece-star" d="M0-15Q2-2 15 0Q2 2 0 15Q-2 2-15 0Q-2-2 0-15Z"/></g>`:''}
    ${stage===4?'<g class="quiz-piece quiz-sparks"><path d="m68 47-6-8m14 3-2-11m94 87 6 8m-15-3 2 11"/><circle cx="178" cy="67" r="3"/></g>':''}
  </svg>`;
  return {stage,caption:count===0?'即将对你进行一些不必要但有趣的研究。':caption,art};
}

const partColors=['#26b59d','#efa243','#8b77cf','#e889b1'];
const partShapes=['<circle r="7"/>','<rect x="-6.5" y="-6.5" width="13" height="13" rx="2"/>','<path d="M0-8 8 6H-8Z"/>'];

export function quizParts(count,total) {
  return Array.from({length:total},(_,i)=>`<svg viewBox="-9 -9 18 18" class="quiz-component" data-collected="${i<count}" fill="${partColors[i%4]}">${partShapes[i%3]}</svg>`).join('');
}

export function formingArt(total) {
  const parts=Array.from({length:total},(_,i)=>{
    const angle=i*2.39996;
    const from=61+35*(i%5)/4;
    const to=8+39*Math.sqrt(i/total);
    const x=n=>(Math.cos(angle)*n).toFixed(1);
    const y=n=>(Math.sin(angle)*n*.83).toFixed(1);
    return `<g class="forming-piece" fill="${partColors[i%4]}" style="--from-x:${x(from)}px;--from-y:${y(from)}px;--to-x:${x(to)}px;--to-y:${y(to)}px;--arrival-delay:${(i%6)*45}ms">${partShapes[i%3]}</g>`;
  }).join('');
  return `<svg viewBox="0 0 240 210" aria-hidden="true"><circle class="forming-guide" cx="120" cy="105" r="83"/><circle class="forming-guide" cx="120" cy="105" r="55"/><path class="forming-guide" d="M120 13v184M18 105h204"/><g transform="translate(120 105)">${parts}</g></svg>`;
}
