import { encode, titles } from '../engine/core.mjs';
import { render, STATES } from '../engine/render.mjs';
import { svgDocument } from '../engine/render-v2.mjs';
import { drawQ, logo } from '../engine/brand.mjs';
import { drawSVG, svgPNG, formLink } from '../engine/exports.mjs';

const inner=svg=>svg.replace(/^<svg[^>]*>|<\/svg>$/g,'');
const font="Arial, 'Microsoft YaHei', 'PingFang SC', sans-serif";
const paper='#f8f6ee', ink='#22342c';

export function qSticker(id=null,phase=0,animated=false) {
  const [sx,sy,angle,dy,gaze,lid,expression,scatter]=STATES[id]?.action??[1,1,0,0,0,0,'smile',0];
  const wave=Math.sin(phase*2*Math.PI);
  const special = id===7||id===31 ? 'jump' : id===30||id===32 ? 'squash' : id===33||id===34 ? 'wobble' : 'drift';
  const profile = {
    drift:{travel:-4,tilt:2,squash:0},
    jump:{travel:-18,tilt:6,squash:.07},
    squash:{travel:2,tilt:0,squash:.24},
    wobble:{travel:-8,tilt:13,squash:.11}
  }[special];
  const blink=Math.max(lid,Math.sin(phase*Math.PI)>.98 ? .90 : lid);
  const motion=animated ? `<style>@media(prefers-reduced-motion:no-preference){.pose{animation:float 3s ease-in-out infinite}.q-face{animation:blink 4s ease-in-out infinite;transform-origin:0 -6px}@keyframes blink{0%,85%,93%,100%{transform:scaleY(1)}89%{transform:scaleY(.06)}}@keyframes float{0%,100%{transform:translateY(0px)}50%{transform:translateY(${profile.travel}px) rotate(${profile.tilt}deg) scale(${1+profile.squash*.65},${1-profile.squash})}}}</style>` : '';
  const marks=scatter>.08 ? `<path d="M-56-16l-12-7m110-13l9-8m-4 78l15 6" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>` : '';
  return svgDocument(512,512,motion+`<g transform="translate(256 ${230+dy*2}) scale(2.85)"><g class="pose"><g transform="translate(0 ${wave*profile.travel}) rotate(${angle+wave*profile.tilt}) scale(${sx*(1+profile.squash*wave*.65)} ${sy*(1-profile.squash*wave)})">${drawQ({gaze:gaze+wave*2,lid:blink,expression})}${marks}</g></g></g>`);
}

export async function makeFormCard(id,base) {
  const {default:QR}=await import('qrcode');
  const payload=base?formLink(id,base):encode(id);
  const {modules}=QR.create(payload,{errorCorrectionLevel:'M'});
  const q=modules.size;
  let qrPath='';
  for(let y=0;y<q;y++) for(let x=0;x<q;x++) if(modules.data[y*q+x]) qrPath+=`M${x+4} ${y+4}h1v1h-1z`;
  const art=inner(render(id));
  return svgDocument(1080,1350,`<rect width="1080" height="1350" fill="${paper}"/><g transform="translate(68 45) scale(.58)">${inner(logo())}</g>
    <path d="M70 145H1010M70 1030H1010" stroke="${ink}" stroke-width="2"/>
    <g transform="translate(114 163) scale(1.065)">${art}</g>

    <path d="M70 1024H1010" stroke="${ink}" stroke-width="2"/>
    <g fill="${ink}" font-family="${font}"><text x="70" y="1101" font-size="52" font-weight="700">${titles[id.title][0]}</text><text x="70" y="1160" font-size="24">FORM CODE / 形状代码</text><text x="70" y="1212" font-size="20" font-family="monospace">${encode(id)}</text><text x="70" y="1282" font-size="22">${base?'扫码恢复这个形状':'扫码读取形状代码'}</text></g>
    <g transform="translate(787 1073) scale(${224/(q+8)})" shape-rendering="crispEdges"><rect width="${q+8}" height="${q+8}" fill="#fff"/><path d="${qrPath}" fill="#14251e"/></g>`);
}

export function withStateCaption(svg,state) {
  const text=STATES[state]?.name;
  if (!text) return svg;
  return svgDocument(512,512,`<g transform="translate(35 0) scale(.86)">${inner(svg)}</g><rect x="72" y="420" width="368" height="59" rx="28" fill="${paper}"/><text x="256" y="458" text-anchor="middle" font-size="28" font-weight="700" font-family="${font}" fill="${ink}">${text}</text>`);
}
export async function gifBlob(frame,{transparent=false,onProgress=()=>{}}={}) {
  const {GIFEncoder,quantize,applyPalette}=await import('gifenc');
  const gif=GIFEncoder(), canvas=document.createElement('canvas');
  const frames=18;
  for(let i=0;i<frames;i++) {
    await drawSVG(frame(i/frames),{maxSize:384,canvas});
    const {width,height}=canvas;
    const {data}=canvas.getContext('2d').getImageData(0,0,width,height);
    if (transparent) for(let p=3;p<data.length;p+=4) data[p]=data[p]<135 ? 0 : 255;
    const format=transparent?'rgba4444':'rgb565';
    const palette=quantize(data,transparent?120:128,{format,oneBitAlpha:transparent,clearAlpha:transparent});
    const index=applyPalette(data,palette,format);
    const transparentIndex=transparent ? palette.findIndex(p=>p[3]===0) : -1;
    gif.writeFrame(index,width,height,{palette,delay:110,repeat:0,transparent:transparentIndex>=0,transparentIndex:Math.max(0,transparentIndex),dispose:transparent?2:1});
    if(i%3===0){onProgress((i+1)/frames);await new Promise(requestAnimationFrame);}
  }
  gif.finish();
  return new Blob([gif.bytes()],{type:'image/gif'});
}

export function personalFrame(id,state,phase) {
  const svg=render(id,{format:'sticker',state,phase});
  if (id.version!==1) return svg;
  return svgDocument(512,512,`<g transform="translate(0 ${Math.sin(phase*Math.PI*2)*10})">${inner(svg)}</g>`);
}

export async function stickerPack(id,official,onProgress=()=>{}) {
  const { zipSync }=await import('fflate');
  const archive={};
  for (const state of STATES) {
    const svg=official?qSticker(state.id):render(id,{format:'sticker',state:state.id});
    const png=await svgPNG(svg);
    archive[`${String(state.id+1).padStart(2,'0')}-${state.name}.png`]=new Uint8Array(await png.arrayBuffer());
    onProgress((state.id+1)/STATES.length);
  }
  return new Blob([zipSync(archive,{level:1})],{type:'application/zip'});
}

