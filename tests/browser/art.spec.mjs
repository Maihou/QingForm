import {test,expect} from '@playwright/test';
import {PNG} from 'pngjs';
import {readFileSync} from 'node:fs';
import {createIdentity,CURRENT_VERSION,encode,rng,titles} from '../../engine/core.mjs';
import {brandIcon,logo} from '../../engine/brand.mjs';
import {render,scene} from '../../engine/render.mjs';
import {qSticker} from '../../src/output.mjs';

const form=(seed,answers)=>createIdentity(answers,seed,CURRENT_VERSION).identity;
const svg=s=>`<img src="data:image/svg+xml,${encodeURIComponent(s)}" alt="">`;

test('brand at favicon sizes, motion shapes and all eight composition systems',async({page},info)=>{
  test.skip(info.project.name!=='desktop');
  const png=PNG.sync.read(readFileSync(new URL('../../assets/q-icon-512.png',import.meta.url)));
  expect([png.width,png.height,png.data[3]]).toEqual([512,512,0]);
  const r=rng(1004),samples=new Map();
  for(let i=0;i<400&&samples.size<8;i++){
    const id=form(7611+i,Array.from({length:24},()=>Math.floor(r()*4)));
    const {mode}=scene(id);
    if(!samples.has(mode)) samples.set(mode,id);
  }
  expect(samples.size).toBe(8);
  const sizes=[16,32,64].map(px=>`<div style="width:${px}px">${svg(brandIcon())}</div>`).join('');
  const brand=`<header><div>${svg(logo())}${sizes}</div><div>${svg(logo({light:true}))}${sizes}</div></header>`;
  const states=[null,2,8,9,11,15,26,30,31,32,33,35].map(id=>`<div>${svg(qSticker(id))}</div>`).join('');
  const artwork=[...samples].sort(([a],[b])=>a-b).map(([i,id])=>`<article>${svg(render(id))}<figcaption>${i+1} · ${titles[id.title][0]}</figcaption></article>`).join('');
  await page.setContent(`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><style>
  body{margin:30px;background:#f8f6ee;color:#22342c;font:16px Microsoft YaHei,sans-serif}
  header,main,section{display:grid;gap:12px}header{grid-template-columns:1fr 1fr}
  header>div{display:flex;min-height:100px;align-items:center;gap:22px;padding:12px 20px;background:#f0ecdf;border-radius:12px}
  header>div:last-child{background:#163d2e}
  header>div>img{width:220px}img{display:block;width:100%}
  main{grid-template-columns:repeat(4,1fr)}section{grid-template-columns:repeat(12,1fr);margin:16px 0}
  section div{background:#dff2e8;border-radius:12px}article img{border-radius:12px}figcaption{margin-top:7px}
  </style>${brand}<section>${states}</section><main>${artwork}</main></html>`);
  await expect(page.locator('main img')).toHaveCount(8);
  expect(await page.locator('img').evaluateAll(imgs=>imgs.every(node=>node.complete&&node.naturalWidth))).toBe(true);
  await page.screenshot({path:'.transfer/qa/desktop-art-audit.png',fullPage:true});
});

test('cross-engine recovery, personal states and SVG rasterization',async({page},info)=>{
  test.skip(!['firefox','webkit'].includes(info.project.name));
  const id=form(3981,Array(24).fill(0)),code=encode(id);
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('/#form='+code);
  await expect(page.locator('.result-copy h1')).toHaveText(titles[id.title][0]);
  const master=page.locator('.result-hero img');
  const src=await master.getAttribute('src');
  await page.reload();
  await expect(master).toHaveAttribute('src',src);
  const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'下载母作品',exact:true}).click()]);
  expect(await file.failure()).toBeNull();
  const png=PNG.sync.read(readFileSync(await file.path()));
  expect([png.width,png.height]).toEqual([800,800]);
  await page.getByRole('button',{name:'状态',exact:true}).click();
  await page.getByRole('button',{name:'精神离线',exact:true}).click();
  await expect(page.locator('.preview-caption strong')).toHaveText('精神离线');
  expect(errors).toEqual([]);
});
