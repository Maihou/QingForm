import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { chromium, expect } from '@playwright/test';
import { unzipSync } from 'fflate';
import { createIdentity, encode } from '../engine/core.mjs';

const {version}=JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8'));
const files=unzipSync(await readFile(new URL(`../dist-minitool/QingForm-Xiaohongshu-${version}.zip`,import.meta.url)));
const types={html:'text/html',js:'application/javascript',css:'text/css',svg:'image/svg+xml',json:'application/json'};
const server=createServer((request,response)=>{
  const name=new URL(request.url,'http://localhost').pathname.slice(1)||'index.html';
  if (!Object.hasOwn(files,name)) {response.writeHead(404).end();return;}
  response.writeHead(200,{
    'Content-Type':(types[name.split('.').pop()]||'application/octet-stream')+'; charset=utf-8',
    'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; form-action 'none'; base-uri 'none'"
  }).end(files[name]);
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port+'/';
const browser=await chromium.launch({executablePath:process.env.QINGFORM_BROWSER_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});

async function installBridge(page,{failRead=false,legacy=false}={}) {
  const state={archive:null,writes:0,images:new Map(),saved:[],shared:[]};
  await page.exposeFunction('minitoolTestRead',()=>state.archive);
  await page.exposeFunction('minitoolTestWrite',data=>{state.archive=data;state.writes++;});
  await page.exposeFunction('minitoolTestFile',data=>{
    const path='xhsfile://tmp/'+state.images.size;
    state.images.set(path,data);
    return path;
  });
  await page.exposeFunction('minitoolTestSaved',item=>state.saved.push(item));
  await page.exposeFunction('minitoolTestShared',item=>state.shared.push(item));
  await page.addInitScript(({failRead,legacy})=>{
    for(const name of ['localStorage','sessionStorage','indexedDB']) {
      Object.defineProperty(window,name,{get(){throw Error(name+' is disabled');}});
    }
    Object.defineProperty(navigator,'clipboard',{get(){throw Error('clipboard is disabled');}});
    if(legacy){
      Object.defineProperty(Element.prototype,'getAnimations',{value:undefined});
      Object.defineProperty(HTMLImageElement.prototype,'decode',{value:undefined});
    }
    const windowInfo={windowHeight:844,safeArea:{top:27,bottom:820},menuButtons:{capsule:{width:82,height:30,bottom:48}}};
    window.xhs={
      launchOptions:{miniToolEnv:{buildVersion:9561004,windowInfo}},
      miniTool:{
        getWindowInfo:async()=>windowInfo,
        getStorage:async()=>{
          if(failRead)throw Error('cannot read existing storage');
          return {errMsg:'getStorage:ok',data:await window.minitoolTestRead()};
        },
        setStorage:async({data})=>{
          await window.minitoolTestWrite(data);
          return {errMsg:'setStorage:ok'};
        },
        writeTempFile:async({data})=>({filePath:await window.minitoolTestFile(data)}),
        saveMediaToPhotosAlbum:async({items})=>{
          await window.minitoolTestSaved(items[0]);
          return {errMsg:'saveMediaToPhotosAlbum:ok',results:[{index:0,errCode:0}]};
        },
        share:async options=>{await window.minitoolTestShared(options);return {errMsg:'share:ok'};}
      }
    };
  },{failRead,legacy});
  return state;
}

try {
  const staticPage=await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:568}});
  await staticPage.goto(url);
  await expect(staticPage.getByRole('heading',{name:'你是个什么东西？'})).toBeVisible();
  await expect(staticPage.locator('.minitool-opening [role=status]')).toBeVisible();
  await staticPage.close();
  console.log('静态首屏在禁用 JavaScript 时可见。');

  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const state=await installBridge(page,{legacy:true});
  const issues=[];
  const external=[];
  page.on('pageerror',error=>issues.push(error.message));
  page.on('console',message=>{if(message.type()==='error')issues.push(message.text());});
  page.on('request',request=>{if(/^https?:/.test(request.url())&&!request.url().startsWith(url))external.push(request.url());});
  await page.goto(url);
  await expect(page.locator('.hero-eye')).toBeInViewport({ratio:1});
  await expect(page.locator('.hero-or')).toHaveText('OR');
  await expect(page.locator('.hero-meta')).toBeInViewport({ratio:1});
  await page.getByRole('button',{name:'开始成形',exact:true}).click();
  await page.locator('.option').first().click();
  await expect(page.locator('.option.is-selected')).toHaveCount(1);
  await page.getByRole('button',{name:'下一题',exact:true}).click();
  await expect.poll(()=>JSON.parse(state.archive||'{}').draft?.index).toBe(1);
  await page.reload();
  await page.getByRole('button',{name:'继续成形',exact:true}).click();
  await expect(page.locator('.quiz-status strong')).toHaveText('2');
  for(let i=1;i<24;i++) {
    const notice=page.getByRole('button',{name:'关闭临时通知'});
    if(await notice.isVisible())await notice.click();
    await page.locator('.option').nth(i%4).click();
    await page.getByRole('button',{name:i===23?'生成我的形状':'下一题',exact:true}).click();
  }
  await expect(page.locator('.reading-chapter')).toHaveCount(6);
  await expect(page.locator('.reading-chapter .reading-art')).toHaveCount(9);
  await expect.poll(()=>JSON.parse(state.archive).archive.length).toBe(1);
  await expect.poll(()=>page.locator('html').evaluate(node=>node.style.getPropertyValue('--container-content-top'))).toBe('56px');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  await page.getByRole('button',{name:'保存母作品',exact:true}).click();
  await expect.poll(()=>state.saved.length).toBe(1);
  const saved=state.saved[0];
  assert.equal(saved.type,'image');
  const data=state.images.get(saved.filePath)||saved.filePath;
  assert.match(data,/^data:image\/png;base64,/);

  await page.getByRole('button',{name:'分享形状',exact:true}).click();
  await expect(page.locator('[data-card] img')).toBeVisible();
  await page.getByRole('button',{name:'选中代码',exact:true}).click();
  const field=page.locator('#form-code');
  const code=await field.inputValue();
  assert.match(code,/^QF2-/);
  assert.equal(await field.evaluate(node=>node.selectionEnd-node.selectionStart),code.length);
  await page.getByRole('button',{name:'分享形状卡',exact:true}).click();
  await expect.poll(()=>state.shared.length).toBe(1);
  assert.equal(state.shared[0].type,'image');

  await page.getByRole('button',{name:'转换与保存',exact:true}).click();
  await page.getByRole('button',{name:'手机壁纸',exact:true}).click();
  await page.getByRole('button',{name:'保存 PNG',exact:true}).click();
  await expect.poll(()=>state.saved.length).toBe(2);
  await page.getByRole('button',{name:'分享海报',exact:true}).click();
  const poster=decodeURIComponent((await page.getByAltText('分享海报').getAttribute('src')).split(',')[1]);
  assert.match(poster,/aria-label="QingForm".*?translate\(187 48\)/s);

  await page.getByRole('button',{name:'状态',exact:true}).click();
  await page.getByRole('button',{name:'保存循环 GIF',exact:true}).click();
  await expect.poll(()=>state.saved.length,{timeout:15000}).toBe(3);
  const gif=state.images.get(state.saved[2].filePath)||state.saved[2].filePath;
  assert.match(gif,/^data:image\/gif;base64,/);

  await page.getByRole('button',{name:'形状合影',exact:true}).click();
  await page.locator('#meeting-code').fill(code);
  await page.getByRole('button',{name:'生成合影',exact:true}).click();
  await expect(page.getByRole('img',{name:'形状合影'})).toBeVisible();
  await page.getByRole('button',{name:'胶片',exact:true}).click();
  await page.getByRole('button',{name:'深绿',exact:true}).click();
  await page.getByLabel('合影标题').fill('形状初次会面');
  await page.getByLabel('显示形状名称').uncheck();
  const meeting=decodeURIComponent((await page.getByAltText('形状合影').getAttribute('src')).split(',')[1]);
  assert.match(meeting,/viewBox="0 0 900 1350".*?fill="#233932".*?形状初次会面/s);
  await page.getByRole('button',{name:'保存合影',exact:true}).click();
  await expect.poll(()=>state.saved.length).toBe(4);
  const meetingData=state.images.get(state.saved[3].filePath)||state.saved[3].filePath;
  assert.match(meetingData,/^data:image\/png;base64,/);
  const png=Buffer.from(meetingData.split(',')[1],'base64');
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[900,1350]);

  await page.getByRole('button',{name:'我的形状',exact:true}).click();
  await expect(page.locator('.archive-row')).toHaveCount(1);
  await page.getByRole('dialog').getByRole('button',{name:'恢复形状',exact:true}).click();
  const previous=encode(createIdentity(Array(24).fill(0),12,1).identity);
  await page.locator('#restore-code').fill(previous);
  await page.getByRole('button',{name:'恢复作品',exact:true}).click();
  await expect(page.locator('.reading-chapter')).toHaveCount(1);
  assert.deepEqual(issues,[]);
  assert.deepEqual(external,[]);
  await page.close();
  console.log('移动视口与模拟原生桥接：续答、24 题、六章报告、母作品/壁纸/合影 PNG、GIF、选中代码、分享卡、V1 恢复和安全区通过。');

  const failure=await browser.newPage({viewport:{width:1366,height:900}});
  const failedState=await installBridge(failure,{failRead:true});
  await failure.goto(url);
  await failure.getByRole('button',{name:'开始成形',exact:true}).click();
  await failure.locator('.option').first().click();
  await expect(failure.locator('.quiz-status')).toBeVisible();
  await expect(failure.locator('.toast')).toContainText('储存暂不可用');
  assert.equal(failedState.writes,0);
  await failure.close();
  console.log('桌面视口：存储读取失败时，答题可继续，原档案未被覆盖。');
} finally {
  await browser.close();
  server.close();
}
