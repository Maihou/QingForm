import { rng, titles, validateIdentity } from './core.mjs';
import * as v1 from './render-v1.mjs';
import { drawQ, placeLogo } from './brand.mjs';
import { pairArtwork } from './meeting-art.mjs';

export const formats = Object.freeze({
  master: [800,800], phone: [1080,1920], desktop: [1920,1080], avatar: [512,512],
  sticker: [512,512], poster: [1080,1350], pattern: [800,800]
});
const round = n => Math.round(n * 1000) / 1000;
const neutral = [1,1,0,0,0,0,'smile',0];
const star = 'M0-17Q3-3 17 0Q3 3 0 17Q-3 3-17 0Q-3-3 0-17Z';
const safeFace = {
  0:[0,0,.92],1:[0,7,.85],2:[0,17,.78],3:[0,6,.73],4:[-15,6,.56],
  5:[0,0,.9],6:[0,0,.9],7:[-9,7,.8],8:[0,2,.74],9:[0,0,.56],
  10:[0,19,.60],11:[0,1,.62],12:[0,0,.57],13:null,14:[0,0,.63],
  15:[0,0,.80],16:[0,0,.79],17:[2,10,.77],18:[0,9,.76],19:[0,0,.8]
};

const arrangements = [
  {lead:[0,0], satellites:[[-97,58],[102,-79],[120,45],[-128,-55],[20,126],[95,120]]},
  {lead:[-35,18], satellites:[[97,-77],[-135,-101],[125,74],[32,133],[48,-127],[-153,83]]},
  {lead:[-25,5], satellites:[[93,-53],[-95,-111],[116,69],[36,132],[-142,61],[113,-124]]},
  {lead:[0,0], satellites:[[108,48],[-106,-54],[67,-111],[-77,104],[121,-55],[4,120]]},
  {lead:[-7,-34], satellites:[[66,72],[-87,70],[32,124],[-53,-103],[126,-42],[-115,124]]},
  {lead:[-66,22], satellites:[[68,71],[104,-48],[-117,-92],[130,45],[-31,125],[17,-116]]},
  {lead:[0,0], satellites:[[-109,-93],[110,93],[110,-93],[-109,93],[0,-125],[0,128]]},
  {lead:[-46,-17], satellites:[[80,31],[111,-81],[-85,100],[5,111],[22,-118],[115,116]]}
];

function weightedMode(g,r) {
  const weights=[1+g.Connection,.7+2*(1-g.Order),.7+2*g.Order,.7+g.Rhythm+g.Connection,
    .7+g.Expansion,.7+g.Playfulness,.7+g.Order+g.Rhythm,.7+g.Mutation];
  let ticket=r()*weights.reduce((sum,value)=>sum+value,0);
  return weights.findIndex(value=>(ticket-=value)<=0);
}

export function composition(id) {
  const base=v1.scene(id);
  const {g,p,nodes,q}=base;
  const r=rng(id.seed^0x1a2b7f11), turn=r();
  const mode=weightedMode(g,r);
  const {lead,satellites}=arrangements[mode];
  const [first,...rest]=nodes;
  const side=turn>.62 ? -1 : 1;
  const leadSize=[101,90,90,88,85,96,78,94][mode]+g.Expansion*20;
  const main={...first,x:lead[0]*side,y:lead[1],size:leadSize,angle:first.angle*.83};
  const support=rest.slice(0,satellites.length).map((n,i)=>{
    const [x,y]=satellites[i];
    const wiggle=(1-g.Order)*25;
    const size=i===0 ? 43+g.Connection*24 : i>2 ? 15+g.Diversity*10 : 26+g.Density*23;
    return {...n,x:(x+(r()-.5)*wiggle)*side,y:y+(r()-.5)*wiggle,size,
      style:i===0?'solid':i>2?'mark':r()<.48?'line':'solid'};
  });
  const bearing=turn<.35?-1:1;
  const signature={...q,x:139*bearing,y:136,size:19+g.Signature*10};
  return {...base,g,p,mode,nodes:[main,...support],q:signature,turn};
}

function stroke(color, width) {
  return `stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"`;
}

function face(g, act, ink) {
  const level = g.Anthropomorphism;
  if (level < .44) return '';
  const [,,,,gaze,lid,mouth] = act;
  if (level < .52) {
    return [-11,11].map(x=>lid>.55
      ? `<path d="M${x-4} -5h8" ${stroke(ink,2.5)}/>`
      : `<circle cx="${x+gaze*.35}" cy="-5" r="3.3" fill="${ink}"/>`).join('');
  }
  const eye = (x, rx, ry) => {
    if (lid > .85) return `<path d="M${x-rx} -5q${rx} 5 ${rx*2} 0" fill="none" ${stroke(ink,2.7)}/>`;
    return `<ellipse cx="${x}" cy="-5" rx="${rx}" ry="${round(ry*(1-lid))}" fill="#fffaf0"/><ellipse cx="${round(x+gaze*.42)}" cy="-4" rx="${round(rx*.42)}" ry="${round(ry*(1-lid)*.47)}" fill="#202923"/>`;
  };
  const mouthPaths = {smile:'M-7 12q7 8 16 0',line:'M-7 15h14',open:'M-8 12q8 6 16 0q-1 18-8 16q-7 0-8-16Z',hiss:'M-9 14q8-7 18 0q-9 10-18 0Z',o:'M-3 15a3 3 0 1 0 6 0a3 3 0 1 0-6 0'};
  return eye(-13,10+g.Expressiveness*3,13)+eye(12,9,11)+
    `<path d="${mouthPaths[mouth]}" fill="${mouth==='line'||mouth==='smile'?'none':ink}" ${stroke(ink,2.6)}/>`;
}

function shape(n,g,p,act,index) {
  const [sx,sy,angle,dy,,,,scatter] = n.main ? act : neutral;
  const d = v1.prototypes[Math.floor(n.prototype/5)][n.prototype%5];
  const stretch = 1+(g.Mutation-.5)*.29;
  const scale = n.size/46;
  const expand = n.main ? 1 : 1+act[7];
  const transform = `translate(${round(n.x*expand)} ${round(n.y*expand+dy)}) rotate(${round(n.angle+angle+act[7]*index*13)}) scale(${round(scale*stretch*sx)} ${round(scale/stretch*sy)})`;
  const [fx,fy,fs] = safeFace[n.prototype] ?? [0,0,0];
  const foreground = p.family===6 ? '#fffaf0' : '#202923';
  const faceMarkup = n.main&&fs ? `<g transform="translate(${fx} ${fy}) scale(${fs})">${face(g,act,foreground)}</g>` : '';
  const outline = n.main && g.Geometry>.58 ? ' '+stroke(n.color,round(1+g.Softness*3)) : '';
  if (n.style==='mark') {
    const mark = index%2 ? `<path d="${star}" fill="${n.color}" transform="scale(2)"/>` : `<circle r="24" fill="none" ${stroke(n.color,7)}/>`;
    return `<g transform="${transform}">${mark}</g>`;
  }
  return `<g transform="${transform}"><path d="${d}" fill="${n.style==='line'?'none':n.color}" fill-rule="evenodd"${n.style==='line'?' '+stroke(n.color,5):outline}/>${faceMarkup}</g>`;
}

export function drawSubject({nodes,g,p},state) {
  return shape({...nodes[0],x:0,y:0,size:49},g,p,v1.STATES[state].action,0);
}

function signature(q,g,p,act) {
  const variant = g.Anthropomorphism<.44?'silhouette':g.Signature<.48?'mark':'flat';
  const ink = p.family===6?'#fffaf0':'#202923';
  return `<g transform="translate(${q.x} ${q.y}) rotate(${round(-8+act[2]*.24)}) scale(${round(q.size/70)})">${drawQ({fill:q.color,ink,variant,gaze:act[4],lid:act[5],expression:act[6]})}</g>`;
}

function framework(s,act) {
  const {g,p,mode,turn} = s;
  const a=p.colors[1], b=p.colors[2];
  const group = [
    `<circle r="124" fill="none" ${stroke(a,1.2)} stroke-dasharray="2 8"/>`,
    `<path d="M-164 86Q-108 146-48 104T90 89" fill="none" ${stroke(a,1.5)} stroke-dasharray="2 8"/>`,
    `<path d="M-147-88H149V89H-147Z" fill="none" ${stroke(a,1.2)} stroke-dasharray="4 7"/>`,
    `<ellipse rx="151" ry="86" transform="rotate(-23)" fill="none" ${stroke(a,1.6)}/>`,
    `<path d="M0-140v278M-14 103l14 18 14-18" fill="none" ${stroke(b,1.7)}/>`,
    `<path d="M-167 96A150 150 0 0 1 109-77" fill="none" ${stroke(a,1.6)}/>`,
    `<path d="M-118-120v240M0-120v240M118-120v240M-135-82h271M-135 82h271" fill="none" ${stroke(b,1)} stroke-dasharray="2 7"/>`,
    `<path d="M-155 65Q-44 148 122-132" fill="none" ${stroke(a,1.6)} stroke-dasharray="4 6"/>`
  ];
  const accent = `<path d="${star}" fill="${b}" transform="translate(${turn>.5?-136:134} -118) scale(${round(.52+g.Playfulness*.43)})"/>`;
  return `<g opacity=".63" transform="rotate(${round(act[2]*.3)})">${group[mode]}</g>${accent}`;
}

const stateCues = {
  4:'M-39 0h65m3-6v12m-48-16h-15v20h15',9:'M-34 10l-14-8m20 0l-12-13m-2 29l-18-1',
  14:'M-28-10h13m-6-6v12m29-3h10',15:'M-15-8h22L-9 8h22m5-28h17l-15 12h19',
  19:'M-38 0h28m16 0h28',21:'M-42-5q10-10 20 0t20 0t20 0t20 0',
  24:'M-36 8l10 9 18-25',26:'M-34 3h.1m17-9h.1m20-4h.1',
  27:'M-45-5h26m-30 12h17',31:'M-38-14l8 10-10 10m54-20 8 10-10 10',
  32:'M-42 0q11-9 23 0t24 0t24 0',33:'M-34-7l8 9-8 8m50-18-8 9 8 8'
};

function art(s,act,state,compact) {
  const { g,p,nodes,q } = s;
  const main = compact ? {...nodes[0],x:0,y:0,size:83} : nodes[0];
  const elements = compact ? '' : framework(s,act)+nodes.slice(1).map((n,i)=>shape(n,g,p,act,i+1)).join('');
  const cue = stateCues[state] ? `<path d="${stateCues[state]}" transform="translate(0 ${compact ? -94 : -144})" fill="none" ${stroke(p.colors[2],compact?3:4)}/>` : '';
  return elements+shape(main,g,p,act,0)+signature(compact?{...q,x:77,y:78,size:20}:q,g,p,act)+cue;
}

export function svgDocument(w,h,body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
}

export function render(id,{format='master',state=null,animated=false,phase=0}={}) {
  if (!Object.prototype.hasOwnProperty.call(formats,format)) throw Error('未知画布');
  if (state!==null&&(!Number.isInteger(state)||!v1.STATES[state])) throw Error('未知状态');
  if (!Number.isFinite(phase)) throw Error('未知动画时间');
  const [w,h]=formats[format], s=composition(id), {p,g}=s;
  const act=state===null?neutral:v1.STATES[state].action;
  const compact=format==='avatar'||format==='sticker';
  const showPattern=format==='pattern';
  const content=art(s,act,state,compact);
  let cx=w/2,cy=h/2,sc=Math.min(w/420,h/435);
  if (format==='phone') {cy=h*.615;sc=w/432;}
  if (format==='desktop') {cx=w*.64;sc=h/420;}
  if (format==='poster') {cy=h*.48;sc=w/450;}
  if (compact) sc=w/254;
  else sc /= 1+act[7]*.8;
  const wave=Math.sin(phase*Math.PI*2);
  const zoom=round(1+(state===31?.06:.025)*wave*g.Motion);
  const motion = animated ? `<style>@media(prefers-reduced-motion: no-preference){.drift{animation:drift ${round(5.7-2.3*g.Motion)}s ease-in-out infinite;transform-origin:0 0}@keyframes drift{0%,100%{transform:translateY(0)}50%{transform:translateY(${round(-4-10*g.Motion)}px) rotate(${round((g.Rhythm-.5)*5+act[2]*.16)}deg)}}}</style>` : '';
  const frame=format==='sticker'?'':`<rect width="${w}" height="${h}" fill="${p.bg}"/>`;
  const placed=`<g transform="translate(${cx} ${cy}) scale(${round(sc)})"><g class="drift"><g transform="translate(0 ${round(wave*(-5-9*g.Motion))}) rotate(${round(wave*(2+act[2]*.22))}) scale(${zoom})">${content}</g></g></g>`;
  if (showPattern) {
    const tile=`<rect width="800" height="800" fill="url(#pattern)"/><defs><pattern id="pattern" width="400" height="400" patternUnits="userSpaceOnUse"><g transform="translate(100 100) scale(.43)">${content}</g><g transform="translate(300 300) rotate(180) scale(.43)">${content}</g></pattern></defs>`;
    return svgDocument(w,h,frame+tile);
  }
  const plate=format==='poster'?`${placeLogo(75,44,240,{light:p.ink==='#f7f4ec'})}<path d="M75 130H1005M75 1150H1005" ${stroke(p.ink,2)}/><g fill="${p.ink}" font-family="Arial, 'Microsoft YaHei', 'PingFang SC', sans-serif"><text x="75" y="1237" font-size="66" font-weight="700">${titles[id.title][0]}</text><text x="1005" y="1237" font-size="28" text-anchor="end">FORM ${String(id.seed).slice(0,6)}</text></g>`:'';
  return svgDocument(w,h,motion+frame+placed+plate);
}

// Two figures share a field and retain independent artwork, color and visual identity.
export function meeting(ids,options={}) {
  ids.forEach(validateIdentity);
  if (ids.length===2) {
    const subjects=ids.map(id=>({
      bg:v1.palette(id).bg,
      name:titles[id.title][0],
      art:(id.version===1?v1.render(id):render(id)).replace(/^<svg[^>]*><rect[^>]*\/>|<\/svg>$/g,'')
    }));
    if (options.swap) subjects.reverse();
    const {width,height,body}=pairArtwork(subjects,options);
    return svgDocument(width,height,body);
  }
  const {layout='orbit'}=options;
  if (!['orbit','portrait','contact'].includes(layout)) throw Error('未知合影布局');
  const w=layout==='portrait'?960:1200, h=layout==='portrait'?1200:840;
  const cols=3;
  const rows=Math.ceil(ids.length/cols);
  const cellW=w/cols,cellH=(h-180)/rows;
  const pieces=ids.map((id,i)=>{
    const artSize=Math.min(cellW,cellH)*(layout==='contact'?.66:layout==='portrait'?.80:.84);
    const x=(i%cols+.5)*cellW+(layout==='contact'?(i%2?-25:25):0);
    const y=84+(Math.floor(i/cols)+.5)*cellH+(layout==='orbit'?(i%2?27:-26):0);
    const {bg,ink}=v1.palette(id);
    const svg=(id.version===1?v1.render(id):render(id)).replace(/^<svg[^>]*>|<\/svg>$/g,'');
    const edge=artSize/2;
    const clip='qf-meet-'+i;
    return `<g transform="translate(${x} ${y})">
      <defs><clipPath id="${clip}"><rect x="${-edge}" y="${-edge}" width="${artSize}" height="${artSize}" rx="${edge}"/></clipPath></defs>
      <g clip-path="url(#${clip})"><circle r="${edge}" fill="${bg}"/><g transform="translate(${-edge*.84} ${-edge*.84}) scale(${artSize*.84/800})">${svg}</g></g>
      <text x="0" y="${edge+32}" text-anchor="middle" font-size="24" font-family="Arial, 'Microsoft YaHei', sans-serif" font-weight="700" fill="#202923">${titles[id.title][0]}</text>
      <circle cx="${edge*.9}" cy="${-edge*.8}" r="8" fill="${bg}" stroke="${ink}"/>
    </g>`;
  }).join('');
  return svgDocument(w,h,`<rect width="${w}" height="${h}" fill="#f4eedf"/>
    <path d="M70 76H${w-70}M70 ${h-83}H${w-70}" stroke="#214236" opacity=".55"/>
    <path d="M70 ${h*.58}Q${w*.56} ${h*.03} ${w-70} ${h*.53}" fill="none" stroke="#4f8772" stroke-dasharray="4 8"/>
    <g fill="#214236" font-family="Arial, 'Microsoft YaHei', sans-serif" font-weight="700"><text x="70" y="54" font-size="24">QingForm / Form Meeting</text><text x="70" y="${h-39}" font-size="26">不明物质集合。</text></g>${pieces}`);
}
