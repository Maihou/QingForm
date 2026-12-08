import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {PNG} from 'pngjs';
import jsQR from 'jsqr';
import gifuct from 'gifuct-js';
import {unzipSync} from 'fflate';
import {createIdentity,CURRENT_VERSION,decode,encode,titles} from '../../engine/core.mjs';
import {readForm} from '../../src/form-reading.mjs';

const old='QF1-040KA-AAPAJ-1W18E-2ZZCV-7HVKS-T4JBD-4JJTZ-CE16W-VR';
const sample=createIdentity(Array.from({length:24},(_,i)=>(i+Math.floor(i/3))%4),3981,CURRENT_VERSION).identity;
const alternate=createIdentity(Array(24).fill(1),6018,CURRENT_VERSION).identity;
const sampleCode=encode(sample), alternateCode=encode(alternate);
const next=(page)=>page.getByRole('button',{name:'下一题',exact:true});
const option=(page,n)=>page.locator('.option').nth(n);
const tab=(page,name)=>page.getByRole('navigation',{name:'作品选项'}).getByRole('button',{name,exact:true});
const shot=async(page,info,id)=>page.screenshot({path:`.transfer/qa/${info.project.name}-${id}.png`,animations:'disabled',fullPage:true});
const download=async(page,name)=>{
  const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name,exact:true}).click()]);
  expect(await file.failure()).toBeNull();
  return {data:await readFile(await file.path()),name:file.suggestedFilename()};
};
const openSample=(page)=>page.goto('/#form='+sampleCode);
const widthFits=async(page)=>expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
const previewSVG=async(image)=>decodeURIComponent((await image.getAttribute('src')).split(',')[1]);

test('cover fits short and tall phones with the branded eye and OR',async({page},info)=>{
  if(info.project.name!=='mobile')test.skip();
  for(const viewport of [{width:320,height:568},{width:390,height:630},{width:430,height:932},{width:568,height:320}]){
    await page.setViewportSize(viewport);
    await page.goto('/');
    await expect(page.locator('.hero-eye')).toBeInViewport({ratio:1});
    await expect(page.locator('.hero-or')).toHaveText('OR');
    await expect(page.locator('.hero-meta')).toBeInViewport({ratio:1});
    await expect(page.getByRole('button',{name:'恢复形状',exact:true})).toBeInViewport({ratio:1});
    await expect(page.locator('#examples-title')).not.toBeInViewport();
    await widthFits(page);
  }
});

test('home, 24 answers, keyboard, back, reload, real evidence and retest archive',async({page},info)=>{
  const issues=[];
  page.on('pageerror',err=>issues.push(err.message));
  page.on('console',msg=>{if(['error','warning'].includes(msg.type()))issues.push(msg.text());});
  const network=[];
  page.on('request',req=>{if(/^https?:/.test(req.url())&&!req.url().startsWith('http://127.0.0.1:4318/')) network.push(req.url());});
  await page.goto('/');
  await expect(page).toHaveTitle(/QingForm/);
  await expect(page.getByRole('heading',{name:'你是个什么东西？',exact:true})).toBeVisible();
  await expect(page.locator('.hero-meta')).toBeInViewport();
  await expect(page.getByRole('heading',{name:'一个形状，许多种生活'})).not.toBeInViewport();
  await widthFits(page);
  await shot(page,info,'home');
  await page.getByRole('button',{name:'开始成形',exact:true}).click();
  const companion=page.getByRole('complementary',{name:'小 Q 的答题进度'});
  await expect(companion).toBeInViewport();
  await expect(companion).toHaveAttribute('data-stage','0');
  const character=companion.locator('.quiz-q-float');
  if(info.project.name==='mobile') {
    await expect(character).toHaveCSS('animation-name','none');
    await page.emulateMedia({reducedMotion:'no-preference'});
  }
  await expect(character).toHaveCSS('animation-name','quiz-float');
  const firstCharacter=await character.elementHandle();
  await expect(next(page)).toBeDisabled();
  await option(page,2).click();
  await expect(companion.locator('[data-collected="true"]')).toHaveCount(1);
  await expect(page.locator('.option input').nth(2)).toBeChecked();
  await page.locator('.option input').nth(2).press('ArrowRight');
  await expect(page.locator('.option input').nth(3)).toBeChecked();
  await shot(page,info,'quiz');
  await page.locator('.option input').nth(3).press('Enter');
  expect(await firstCharacter.evaluate(node=>node.isConnected)).toBe(true);
  await option(page,1).click();
  await next(page).click();
  await page.getByRole('button',{name:'上一题'}).click();
  await expect(page.locator('.option input').nth(1)).toBeChecked();
  await page.reload();
  await page.getByRole('button',{name:'继续成形',exact:true}).click();
  await expect(page.locator('.quiz-status strong')).toHaveText('2');
  const optionsTop=()=>page.locator('.options').evaluate(node=>node.getBoundingClientRect().top+scrollY);
  const firstOptionsTop=await optionsTop();
  const scenes=new Set();
  for(let i=1;i<24;i++){
    if(await page.getByRole('button',{name:'关闭临时通知'}).isVisible()) await page.getByRole('button',{name:'关闭临时通知'}).click();
    expect(await optionsTop()).toBeCloseTo(firstOptionsTop,0);
    scenes.add(await page.locator('.question-illustration svg').getAttribute('aria-label'));
    if(info.project.name==='desktop'){
      const question=await page.locator('.quiz-main').boundingBox(), scene=await page.locator('.question-illustration').boundingBox();
      expect(scene.y).toBeCloseTo(question.y,0);
      expect(scene.height).toBeCloseTo(question.height,0);
    }
    await option(page,(i+Math.floor(i/3))%4).click();
    await expect(companion.locator('[data-collected="true"]')).toHaveCount(i+1);
    if((i+1)%6===0){
      await expect(companion).toHaveAttribute('data-stage',String((i+1)/6));
      await expect(page.locator('[data-quiz-count]')).toHaveText(`已答 ${i+1} 题`);
    }
    if(i===5){
      await page.getByRole('button',{name:'上一题'}).click();
      await option(page,0).click();
      await expect(companion).toHaveAttribute('data-stage','1');
      await expect(page.locator('[data-quiz-count]')).toHaveText('已答 6 题');
      await next(page).click();
    }
    if(i===11) await shot(page,info,'quiz-progress-halfway');
    if(i<23) await next(page).click();
  }
  expect(scenes.size).toBe(23);
  await page.getByRole('button',{name:'生成我的形状'}).click();
  const animation=page.locator('.generation');
  await expect(animation).toBeVisible();
  await expect(animation.locator('.forming-piece').first()).toHaveCSS('animation-duration','1.55s');
  await expect(page.locator('.reading-chapter')).toHaveCount(6);
  const record=await page.evaluate(()=>JSON.parse(localStorage.getItem('qingform.local.v1')).archive[0]);
  const reading=readForm(decode(record.code),record);
  await expect(page.locator('.result-eyebrow')).toHaveText('你的内在形状是：');
  await expect(page.locator('.result-copy h1')).toHaveText(reading.title);
  expect(record.narrativeId).toBe(reading.archetypeId);
  await expect(page.locator('.evidence article')).toHaveCount(reading.sections[1].evidence.length);
  await expect(page.locator('.evidence')).toContainText('你选择了');
  await widthFits(page);
  await shot(page,info,'result');
  const master=await page.locator('.result-hero img').getAttribute('src');
  await tab(page,'状态').click();
  await page.getByRole('button',{name:'情绪',exact:true}).click();
  await page.getByRole('button',{name:'正在哈气',exact:true}).click();
  await expect(page.locator('.preview-caption strong')).toHaveText('正在哈气');
  await page.getByRole('button',{name:'恢复原生状态'}).click();
  await expect(page.locator('.preview-caption strong')).toHaveText('原生状态');
  await tab(page,'形状解读报告').click();
  await expect(page.locator('.result-hero img')).toHaveAttribute('src',master);
  await page.getByText('查看 18 项视觉基因',{exact:true}).click();
  await expect(page.locator('.reading-genes h4')).toHaveCount(18);
  await page.getByRole('button',{name:'我的形状',exact:true}).click();
  await page.getByRole('dialog').locator('.archive-row').first().click();
  await expect(page.locator('.result-copy h1')).toHaveText(reading.title);
  await page.getByRole('button',{name:'重新测试'}).click();
  await expect(page.locator('.quiz-status strong')).toHaveText('1');
  await page.getByRole('button',{name:'我的形状',exact:true}).click();
  await expect(page.getByRole('dialog').locator('.archive-row')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  expect(network).toEqual([]);
  expect(issues).toEqual([]);
});

test('quiz retains the scrolled position and an optional surprise only appears once',async({page},info)=>{
  await page.setViewportSize(info.project.name==='mobile'?{width:320,height:520}:{width:1024,height:540});
  await page.addInitScript(()=>{Math.random=()=>0;});
  await page.goto('/');
  await page.getByRole('button',{name:'关于与隐私',exact:true}).click();
  await expect(page.getByRole('dialog')).toContainText('本作品并非权威的心理测试，所给结果仅供娱乐。');
  await page.getByRole('button',{name:'关闭',exact:true}).click();
  await page.getByRole('button',{name:'开始成形',exact:true}).click();
  for (let i=0;i<7;i++) {
    await option(page,0).click();
    await next(page).scrollIntoViewIfNeeded();
    const top=await page.evaluate(()=>scrollY);
    expect(top).toBeGreaterThan(0);
    await next(page).click();
    await expect(page.locator('.quiz-status strong')).toHaveText(String(i+2));
    expect(await page.evaluate(()=>scrollY)).toBeCloseTo(top,0);
  }
  const joke=page.getByRole('complementary',{name:'小 Q 的临时通知'});
  await expect(joke).toContainText('检测到人格。');
  await option(page,2).click();
  await expect(next(page)).toBeEnabled();
  await joke.getByRole('button',{name:'知道了，我会继续拥有人格'}).click();
  await expect(joke).toContainText('系统已收到你的确认。');
  await next(page).click();
  await expect(page.locator('[data-quiz-count]')).toHaveText('已答 8 题');
  await page.getByRole('button',{name:'上一题',exact:true}).click();
  await expect(joke).toBeHidden();
  await page.reload();
  await page.getByRole('button',{name:'继续成形',exact:true}).click();
  await expect(page.locator('.quiz-status strong')).toHaveText('8');
  await expect(joke).toBeHidden();
});

test('V1 and V2 links restore, bad input recovers, sharing does not overwrite records',async({page},info)=>{
  await openSample(page);
  await expect(page.locator('.result-copy h1')).toHaveText(titles[sample.title][0]);
  await expect(page.locator('.form-reading')).toContainText('原始作答留在答题者的设备上');
  await expect(page.locator('.reading-chapter')).toHaveCount(1);
  const master=await page.locator('.result-hero img').getAttribute('src');
  await page.reload();
  await expect(page.locator('.result-hero img')).toHaveAttribute('src',master);
  await page.getByRole('button',{name:'收藏这个形状'}).click();
  await page.goto('/#form='+old);
  await expect(page.locator('.result')).toBeVisible();
  await tab(page,'形状代码').click();
  await expect(page.locator('#form-code')).toHaveValue(old);
  await page.getByRole('button',{name:'我的形状',exact:true}).click();
  await expect(page.locator('.archive-row')).toHaveCount(1);
  await page.getByRole('dialog').getByRole('button',{name:'恢复形状',exact:true}).click();
  await page.getByLabel('代码或链接',{exact:true}).fill('QF9-invalid');
  await page.getByRole('button',{name:'恢复作品'}).click();
  await expect(page.locator('#restore-error')).toContainText('不支持');
  await page.getByLabel('代码或链接',{exact:true}).fill(alternateCode);
  await page.getByRole('button',{name:'恢复作品'}).click();
  await expect(page.locator('.result-copy h1')).toHaveText(titles[alternate.title][0]);
  await page.getByRole('button',{name:'我的形状',exact:true}).click();
  await expect(page.locator('.archive-row')).toHaveCount(1);
  await page.getByRole('button',{name:'关闭'}).click();
  await tab(page,'形状合影').click();
  await page.getByLabel('对方的代码或链接').fill(old);
  await page.getByRole('button',{name:'生成合影'}).click();
  await expect(page.getByAltText('形状合影')).toBeVisible();
  await shot(page,info,'meeting');
  await page.getByRole('button',{name:'竖幅',exact:true}).click();
  const svg=await download(page,'合影 SVG');
  expect(svg.data.toString()).toContain('viewBox="0 0 960 1200"');
  const image=page.getByAltText('形状合影');
  for(const name of ['留白','拍立得','胶片']){
    const before=await previewSVG(image);
    await page.getByRole('button',{name,exact:true}).click();
    expect(await previewSVG(image)).not.toEqual(before);
  }
  await page.getByRole('button',{name:'深绿',exact:true}).click();
  await page.getByLabel('合影标题').fill('周末 & <见面>');
  const beforeSwap=await previewSVG(image);
  await page.getByRole('button',{name:'交换形状顺序'}).click();
  expect(await previewSVG(image)).not.toEqual(beforeSwap);
  await page.getByLabel('显示形状名称').uncheck();
  const custom=await previewSVG(image);
  expect(custom).toContain('周末 &amp; &lt;见面&gt;');
  expect(custom).not.toContain(titles[alternate.title][0]);
  expect(custom).toContain('fill="#233932"');
  expect((await download(page,'合影 SVG')).data.toString()).toEqual(custom);
  const png=PNG.sync.read((await download(page,'合影 PNG')).data);
  expect([png.width,png.height]).toEqual([900,1350]);
  await page.getByText('更换合影对象',{exact:true}).click();
  await page.getByLabel('对方的代码或链接').fill(sampleCode);
  await page.getByRole('button',{name:'应用新对象'}).click();
  expect(await previewSVG(image)).not.toEqual(custom);
  await expect(page.getByLabel('合影标题')).toHaveValue('周末 & <见面>');
  await tab(page,'形状解读报告').click();
  await expect(page.locator('.result-copy h1')).toHaveText(titles[alternate.title][0]);
});

test('PNG dimensions, wallpapers, vector downloads, QR round trip and local archive',async({page,context},info)=>{
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  await openSample(page);
  const png=PNG.sync.read((await download(page,'下载母作品')).data);
  expect([png.width,png.height]).toEqual([800,800]);
  await tab(page,'转换与下载').click();
  for(const [name,w,h] of [['手机壁纸',1080,1920],['桌面壁纸',1920,1080],['头像',512,512],['分享海报',1080,1350],['平铺纹样',800,800]]){
    await page.getByRole('button',{name,exact:true}).click();
    const result=PNG.sync.read((await download(page,'下载 PNG')).data);
    expect([result.width,result.height]).toEqual([w,h]);
  }
  await page.getByRole('button',{name:'分享海报',exact:true}).click();
  const poster=(await download(page,'下载 SVG')).data.toString();
  expect(poster).toContain('aria-label="QingForm"');
  expect(poster).toContain('translate(187 48)');
  expect(poster).toEqual(await previewSVG(page.getByAltText('分享海报')));
  await page.getByRole('button',{name:'手机壁纸',exact:true}).click();
  await page.getByRole('button',{name:'9:20',exact:true}).click();
  const colors=page.getByRole('group',{name:'背景色'});
  await colors.getByRole('button').nth(1).click();
  const fill=await colors.getByRole('button').nth(1).locator('span').evaluate(node=>node.style.getPropertyValue('--swatch'));
  await shot(page,info,'series');
  const wallpaper=(await download(page,'下载 SVG')).data.toString();
  expect(wallpaper).toContain('1080 2400');
  expect(wallpaper).toContain(`fill="${fill}"`);
  const phonePNG=PNG.sync.read((await download(page,'下载 PNG')).data);
  expect([phonePNG.width,phonePNG.height]).toEqual([1080,2400]);
  expect([...phonePNG.data.slice(0,4)]).toEqual([...fill.slice(1).match(/../g).map(c=>parseInt(c,16)),255]);
  await page.getByRole('button',{name:'桌面壁纸',exact:true}).click();
  await page.getByRole('button',{name:'超宽屏',exact:true}).click();
  expect((await download(page,'下载 SVG')).data.toString()).toContain('2560 1080');
  await tab(page,'形状代码').click();
  await expect(page.getByAltText('含二维码的 Form Card')).toBeVisible();
  await page.getByRole('button',{name:'复制代码'}).click();
  expect(await page.evaluate(()=>navigator.clipboard.readText())).toBe(sampleCode);
  await page.getByRole('button',{name:'复制链接'}).click();
  const link=await page.evaluate(()=>navigator.clipboard.readText());
  expect(link).toContain('#form='+sampleCode);
  await shot(page,info,'card');
  const card=PNG.sync.read((await download(page,'二维码卡片')).data);
  const qr=jsQR(new Uint8ClampedArray(card.data),card.width,card.height);
  expect(qr?.data).toBe(link);
  const archive=await download(page,'本地档案');
  expect(JSON.parse(archive.data.toString()).code).toBe(sampleCode);
  await page.getByRole('button',{name:'QingForm 首页'}).click();
  await page.getByRole('button',{name:'恢复形状',exact:true}).click();
  await page.locator('input[type=file]').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:archive.data});
  await expect(page.locator('.result-copy h1')).toHaveText(titles[sample.title][0]);
});

test('36 stickers, transparency, real looping GIF and brand controls',async({page},info)=>{
  await openSample(page);
  await tab(page,'状态').click();
  await page.getByRole('button',{name:'官方小Q'}).click();
  await page.getByRole('button',{name:'异常',exact:true}).click();
  await page.getByRole('button',{name:'变成薄片',exact:true}).click();
  await expect(page.locator('.preview-caption strong')).toHaveText('变成薄片');
  await shot(page,info,'states');
  const still=PNG.sync.read((await download(page,'透明 PNG')).data);
  expect([still.width,still.height,still.data[3]]).toEqual([512,512,0]);
  expect(still.data.some((x,i)=>i%4===3&&x===255)).toBe(true);
  await page.getByLabel('带上状态短语').check();
  await expect(page.locator('.sticker-board img')).toHaveAttribute('src',new RegExp(encodeURIComponent('变成薄片')));
  const captioned=PNG.sync.read((await download(page,'透明 PNG')).data);
  expect(captioned.data[(448*512+256)*4+3]).toBe(255);
  const gif=await download(page,'循环 GIF');
  expect(gif.data.subarray(0,6).toString()).toBe('GIF89a');
  expect(gif.data.includes(Buffer.from('NETSCAPE2.0'))).toBe(true);
  const frames=gifuct.decompressFrames(gifuct.parseGIF(gif.data),true);
  expect(frames).toHaveLength(18);
  expect(frames.every(frame=>frame.transparentIndex!==undefined)).toBe(true);
  expect(Buffer.from(frames[0].patch)).not.toEqual(Buffer.from(frames[5].patch));
  const imageDimensions=await page.evaluate(raw=>new Promise((resolve,reject)=>{
    const image=new Image();
    image.onload=()=>resolve([image.naturalWidth,image.naturalHeight]);
    image.onerror=reject;
    image.src='data:image/gif;base64,'+raw;
  }),gif.data.toString('base64'));
  expect(imageDimensions).toEqual([384,384]);
  const pack=await download(page,'全部 36 张');
  expect(Object.keys(unzipSync(pack.data))).toHaveLength(36);
  await tab(page,'状态').click();
  if(info.project.name==='mobile'){
    await expect(page.getByRole('button',{name:'允许动态'})).toBeVisible();
    expect(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true);
  }else{
    await page.getByRole('button',{name:'暂停动态'}).click();
    await expect(page.getByRole('button',{name:'允许动态'})).toBeVisible();
  }
});
