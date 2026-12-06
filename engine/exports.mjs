import { encode, decode } from './core.mjs';
import { render } from './render.mjs';

export function formLink(identity,base) {
  const url=new URL(base);
  if (!['https:','http:'].includes(url.protocol)) throw Error('无效网页地址');
  url.search='';
  url.hash='form='+encodeURIComponent(encode(identity));
  return url.toString();
}

export function parseForm(input) {
  if (typeof input!=='string'||input.length>2048) throw Error('形状链接或代码长度不正确');
  const value=input.trim();
  if (/^QF\d+-/i.test(value)) return decode(value);
  let url;
  try { url=new URL(value); } catch { throw Error('请输入有效的形状代码或链接'); }
  if (!['https:','http:'].includes(url.protocol)) throw Error('无效链接');
  const params=new URLSearchParams(url.hash.slice(1));
  if (params.getAll('form').length!==1) throw Error('链接中缺少有效形状代码');
  return decode(params.get('form'));
}

export function svgBlob(svg) {
  return new Blob([svg],{type:'image/svg+xml;charset=utf-8'});
}

export async function drawSVG(svg,{pixelRatio=1,maxSize=Infinity,canvas=document.createElement('canvas')}={}) {
  if (![1,2,3].includes(pixelRatio)) throw Error('无效像素比例');
  const url=URL.createObjectURL(svgBlob(svg));
  try {
    const image=new Image();
    await new Promise((resolve,reject)=>{
      image.onload=resolve;
      image.onerror=()=>reject(Error('图像读取失败'));
      image.src=url;
    });
    const scale=Math.min(pixelRatio,maxSize/Math.max(image.naturalWidth,image.naturalHeight));
    const w=Math.max(1,Math.round(image.naturalWidth*scale)),h=Math.max(1,Math.round(image.naturalHeight*scale));
    if (w*h>22_000_000) throw Error('图像尺寸超过内存保护阈值，请降低分辨率');
    if (canvas.width!==w||canvas.height!==h) {canvas.width=w;canvas.height=h;}
    const ctx=canvas.getContext('2d',{willReadFrequently:Number.isFinite(maxSize)});
    if (!ctx) throw Error('此浏览器无法创建绘图画布');
    ctx.clearRect(0,0,w,h);
    ctx.drawImage(image,0,0,w,h);
    return canvas;
  } finally { URL.revokeObjectURL(url); }
}

export async function svgPNG(svg, options) {
  const canvas=await drawSVG(svg,options);
  return new Promise((resolve,reject)=>canvas.toBlob(v=>v?resolve(v):reject(Error('PNG 导出失败')),'image/png'));
}

export function renderPNG(identity,{format='master',state=null,pixelRatio=1}={}) {
  return svgPNG(render(identity,{format,state}),{pixelRatio});
}
