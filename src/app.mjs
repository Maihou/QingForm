import '@fontsource-variable/manrope';
import './style.css';
import wordmark from '../assets/wordmark.svg?url';
import movingWordmark from '../assets/wordmark-motion.svg?url';
import { createIdentity, decode, encode, CURRENT_VERSION, QUESTION_BANK, titles, questions } from '../engine/core.mjs';
import { render, meeting } from '../engine/render.mjs';
import { meetingLayouts } from '../engine/meeting-art.mjs';
import { parseForm, formLink, svgBlob, svgPNG } from '../engine/exports.mjs';
import { home, quiz, quizControls, quizQuestion, generating, generationCopy, mascotLines, result } from './screens.mjs';
import { e, button, icon, img, svgImageSource, quizProgress } from './ui.mjs';
import { questionArt } from './question-art.mjs';
import { loadLocal, writeLocal, saveRecord, makeRecord, restoreArchive, storageAvailable, STORAGE_KEY } from './storage.mjs';
import { gifBlob, makeFormCard, personalFrame, qSticker, stickerPack, withStateCaption } from './output.mjs';
import { renderSeries } from './series.mjs';
import { planQuizJoke, quizJokes } from './quiz-joke.mjs';
import { miniToolBuild, preparePlatform, copyToClipboard, saveMedia, shareMedia, waitForStorage } from './platform.mjs';

const root=document.querySelector('#app');
const local=loadLocal();
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const defaultMeetingOptions={layout:'orbit',theme:'paper',title:'',showNames:true,swap:false};
const s={
  page:'home',tab:'overview',identity:null,record:null,code:null,card:null,cardRequest:null,
  state:null,group:0,official:false,caption:false,format:'master',seriesState:false,guest:null,guestInput:'',meetingOptions:{...defaultMeetingOptions},
  generation:0,exporting:false,mascotTaps:0,reading:null,readingError:false,wallpapers:{phone:{},desktop:{}}
};
Object.defineProperty(s,'paused',{get:()=>!local.motion||reduced.matches});

const opening=miniToolBuild?root.innerHTML:'';
root.innerHTML=`
  <a class="skip" href="#main">跳到主要内容</a>
  <header class="site-header"><div class="wrap header-inner"></div></header>
  <main class="wrap main" id="main" tabindex="-1">${opening}</main>
  <footer class="site-footer wrap"><span>QingForm <span class="footer-dot">/</span> Still forming.</span><button class="link-button" type="button" data-action="about">关于与隐私</button></footer>
  <dialog class="dialog" aria-labelledby="dialog-title"><div class="dialog-body"></div></dialog>
  <div class="toast" role="status" hidden></div>
  <aside class="quiz-joke" aria-label="小 Q 的临时通知" hidden>
    <div class="quiz-joke-heading"><span class="reading-label">${icon('star')}小 Q 的临时通知</span><button type="button" class="icon-button" data-action="dismiss-joke" aria-label="关闭临时通知">${icon('close')}</button></div>
    <div class="quiz-joke-message" role="status"><strong></strong><p></p></div>
    ${button('','ack-joke',{kind:'text'})}
  </aside>`;
const main=root.querySelector('main');
const dialog=root.querySelector('dialog');
const jokePanel=root.querySelector('.quiz-joke');
let lastFocus,toastTimer,jokeTimer,readingModule;

function loadReading() {
  return readingModule??=import('./form-reading.mjs').catch(error=>{readingModule=null;throw error;});
}

function header() {
  root.querySelector('.header-inner').innerHTML=`
    <button class="wordmark" type="button" data-action="home" aria-label="QingForm 首页"><img src="${s.paused?wordmark:movingWordmark}" alt="QingForm"></button>
    <nav aria-label="主导航"><button class="link-button menu-about" type="button" data-action="about">关于</button>
      ${button('我的形状','history',{glyph:'box',kind:'outline'})}</nav>`;
}

function paint({focus=false,scroll=false}={}) {
  if (s.page==='home') main.innerHTML=home(local,s.paused,s.mascotTaps);
  if (s.page==='quiz') paintQuiz();
  if (s.page==='generating') main.innerHTML=generating(s.generation,s.paused);
  if (s.page==='result') main.innerHTML=result(s);
  main.dataset.page=s.page;
  if (scroll) scrollPage(0);
  if (focus) main.querySelector('h1')?.focus({preventScroll:true});
}

function paintQuiz() {
  if (!main.querySelector('.quiz-aside')) {
    main.innerHTML=quiz(local.draft,s.paused);
    return;
  }
  main.querySelector('.quiz-status strong').textContent=local.draft.index+1;
  main.querySelector('.quiz-main').outerHTML=quizQuestion(local.draft);
  main.querySelector('.question-illustration').innerHTML=questionArt(local.draft.index);
  main.querySelector('.quiz-controls').innerHTML=quizControls(local.draft);
  updateQuizProgress();
}

function updateQuizProgress() {
  const count=local.draft.answers.filter(answer=>answer!==null).length;
  const counter=main.querySelector('[data-quiz-count]');
  const countLabel=`已答 ${count} 题`;
  if (counter.textContent!==countLabel) counter.textContent=countLabel;
  const panel=main.querySelector('.quiz-aside');
  panel.dataset.motion=s.paused?'off':'on';
  const {stage,caption,art}=quizProgress(count);
  if (Number(panel.dataset.stage)!==stage) {
    panel.dataset.stage=stage;
    panel.querySelector('.quiz-art').innerHTML=art;
  }
  const line=panel.querySelector('.quiz-caption');
  if(line.textContent!==caption)line.textContent=caption;
  panel.querySelectorAll('.quiz-component').forEach((part,index)=>{
    const value=String(index<count);
    if(part.dataset.collected!==value)part.dataset.collected=value;
  });
}

function page(to) {
  closeQuizJoke();
  s.page=to;
  paint({focus:true,scroll:true});
}

function closeQuizJoke() {
  clearTimeout(jokeTimer);
  if (jokePanel.contains(document.activeElement)) main.querySelector('h1')?.focus({preventScroll:true});
  jokePanel.hidden=true;
}

function showQuizJoke(variant) {
  const {title,body,reply}=quizJokes[variant];
  const acknowledgement=jokePanel.querySelector('[data-action="ack-joke"]');
  jokePanel.hidden=false;
  jokePanel.querySelector('strong').textContent=title;
  jokePanel.querySelector('p').textContent=body;
  acknowledgement.querySelector('span').textContent=reply;
  acknowledgement.disabled=false;
  const expire=()=>{if(jokePanel.matches(':focus-within, :hover'))jokeTimer=setTimeout(expire,1500);else closeQuizJoke();};
  jokeTimer=setTimeout(expire,8500);
}

function moveQuestion(draft,step) {
  closeQuizJoke();
  const top=window.scrollY;
  const shell=main.querySelector('.quiz-shell');
  const oldHeight=shell.getBoundingClientRect().height;
  draft.index+=step;
  const joke=draft.joke;
  const surprise=step>0 && joke && !joke.shown && joke.at===draft.index && draft.answers[draft.index]===null;
  if (surprise) joke.shown=true;
  saveProgress();
  paint({focus:true});
  // A shorter question should not pull the viewport up when the reader is already at the bottom.
  if (top>document.documentElement.scrollHeight-window.innerHeight) shell.style.minHeight=`${oldHeight}px`;
  scrollPage(top);
  if (surprise) showQuizJoke(joke.variant);
}

function scrollPage(top) {
  if (miniToolBuild) window.scrollTo(0,top);
  else window.scrollTo({top,behavior:'instant'});
}

function notify(message) {
  const toast=root.querySelector('.toast');
  clearTimeout(toastTimer);
  toast.hidden=false;
  toast.textContent=message;
  toastTimer=setTimeout(()=>{toast.hidden=true;},4600);
}

function saveProgress() {
  if (!writeLocal(local)) notify(miniToolBuild?'小红书储存暂不可用，本次答题可继续。':'当前浏览器无法保存进度，请保持页面开启。');
}

function clearSharedLink() {
  if(new URLSearchParams(location.hash.slice(1)).has('form')) history.replaceState(null,'',location.pathname+location.search);
}

function showIdentity(id,record=null,{clearLink=true}={}) {
  if (clearLink) clearSharedLink();
  Object.assign(s,{identity:id,record,code:encode(id),card:null,cardRequest:null,tab:'overview',state:null,group:0,official:false,caption:false,format:'master',seriesState:false,guest:null,guestInput:'',meetingOptions:{...defaultMeetingOptions},reading:null,readingError:false,wallpapers:{phone:{},desktop:{}}});
  page('result');
  void loadReading().then(({readForm})=>{
    if(s.identity!==id||s.page!=='result')return;
    s.reading=readForm(id,record);
    if(s.reading.mode==='full'&&!record.narrativeVersion){
      record.narrativeId=s.reading.archetypeId;
      record.narrativeVersion=s.reading.libraryVersion;
      writeLocal(local);
    }
    if(s.tab==='overview')paint({focus:document.activeElement===main.querySelector('h1')});
  }).catch(()=>{
    if(s.identity!==id||s.page!=='result')return;
    s.readingError=true;
    if(s.tab==='overview')paint();
  });
}

function start() {
  clearSharedLink();
  local.draft??={bank:QUESTION_BANK,answers:Array(questions.length).fill(null),index:0};
  local.draft.joke??=planQuizJoke(local.draft.index);
  saveProgress();
  page('quiz');
}

const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
const pauseFor=ms=>new Promise(resolve=>setTimeout(resolve,ms));

function prepareArtwork(svg) {
  const preview=new Image();
  const src='data:image/svg+xml,'+encodeURIComponent(svg);
  if (typeof preview.decode==='function') {
    preview.src=src;
    return preview.decode();
  }
  return new Promise((resolve,reject)=>{
    preview.onload=resolve;
    preview.onerror=reject;
    preview.src=src;
  });
}

function advanceGeneration(stage) {
  s.generation=stage;
  const scene=main.querySelector('.generation');
  if(!scene)return;
  scene.dataset.stage=stage;
  scene.querySelector('[role="status"]').textContent=generationCopy[stage];
}

async function next() {
  const draft=local.draft;
  if (s.page!=='quiz'||draft.answers[draft.index]===null) return;
  if (draft.index<questions.length-1) {
    moveQuestion(draft,1);
    return;
  }
  void loadReading().catch(()=>{});
  s.generation=0;
  page('generating');
  let captionTimer;
  try {
    await nextFrame();
    if (s.page!=='generating') return;
    const artwork=main.querySelector('.generation-art');
    const motion=typeof artwork.getAnimations==='function'?artwork.getAnimations({subtree:true}):[];
    const animate=motion.length>0 || (miniToolBuild && typeof artwork.getAnimations!=='function' && !s.paused);
    const settled=motion.length?Promise.all(motion.map(animation=>Promise.resolve(animation.finished).catch(()=>{}))):
      animate?pauseFor(1800):Promise.resolve();
    const {identity}=createIdentity(draft.answers,undefined,CURRENT_VERSION);
    if(animate)captionTimer=setTimeout(()=>{
      if(s.page!=='generating'||local.draft!==draft)return;
      advanceGeneration(1);
      captionTimer=setTimeout(()=>{
        if(s.page==='generating'&&local.draft===draft)advanceGeneration(2);
      },660);
    },320);
    await Promise.all([prepareArtwork(render(identity)),settled]);
    if (s.page!=='generating'||local.draft!==draft) return;
    const record=makeRecord(identity,draft.answers,'local');
    local.draft=null;
    saveRecord(local,record,{activate:true});
    if (!storageAvailable) notify(miniToolBuild?'未保存到小红书储存，请保管形状代码。':'本机保存失败，可以导出形状代码或档案。');
    showIdentity(identity,record);
  } catch {
    if(s.page==='generating'&&local.draft===draft){page('quiz');notify('这次生成没有完成，答案仍在。请再试一次。');}
  } finally {clearTimeout(captionTimer);}
}

function goBack() {
  if (local.draft.index===0) {page('home');return;}
  moveQuestion(local.draft,-1);
}

function openDialog(kind,error='') {
  if (!dialog.open) lastFocus=document.activeElement;
  let title,content;
  if (kind==='restore') {
    title='恢复形状';
    content=`<p>${miniToolBuild?'粘贴 Form Code 或网页端分享链接。':'粘贴 Form Code、分享链接，或导入之前下载的档案。'}</p>
      <form data-form="restore" novalidate><label for="restore-code">代码或链接</label>
      <textarea name="code" id="restore-code" rows="3" maxlength="2048" placeholder="QF2-…" aria-describedby="restore-error" ${error?'aria-invalid="true"':''} required></textarea>
      <p class="field-msg" id="restore-error" role="alert">${e(error)}</p><button class="btn btn-primary" type="submit">恢复作品 ${icon('arrow')}</button></form>
      ${miniToolBuild?'':'<label class="file-label">导入本地档案<input name="archive" type="file" accept=".json,application/json"></label>'}`;
  } else if (kind==='history') {
    title='我的形状';
    const date=new Intl.DateTimeFormat('zh-CN',miniToolBuild?{year:'numeric',month:'short',day:'numeric'}:{dateStyle:'medium'});
    const list=local.archive.map(row=>{
      const id=decode(row.code);
      return `<li><button class="archive-row" type="button" data-record="${e(row.code)}">
        ${img(render(id,{format:'avatar'}))}<span><strong>${titles[id.title][0]}</strong><small>${row.origin==='local'?'我的作答':'已收藏'} · ${date.format(row.created)}${local.active===row.code?' · 最近一次生成':''}</small></span>${icon('arrow')}</button></li>`;
    }).join('');
    content=local.archive.length?`<ul class="archive-list">${list}</ul>`:'<p>这里原本应该有一个你。目前什么都没有。非常抽象。</p>';
    content+=`<div class="actions">${button(local.draft?'继续成形':'开始成形','start',{kind:'primary'})}${button('恢复形状','restore')}</div>`;
  } else {
    title='关于 QingForm';
    content='<p>一次测试，一个形状，一串代码，无数种表达。QingForm 把 24 道情境题的回答转译为一件视觉作品。小Q是一种永远还在成形的不明物质。</p><p>本作品<strong>并非权威的心理测试，所给结果仅供娱乐。</strong></p>';
    content+=miniToolBuild?'<p>生成和恢复都在当前设备进行。草稿和收藏使用小红书小工具储存。你可以另外保管 Form Code，用它在小工具或网页端恢复作品。</p>':'<p>生成、恢复和导出都在当前设备进行。答案和收藏保留在当前浏览器，清除网站数据后会消失。你可以另外保存 Form Code 或档案。</p>';
    content+=button(s.paused?'允许动态':'暂停动态','motion',{glyph:s.paused?'play':'pause'});
  }
  dialog.dataset.kind=kind;
  dialog.querySelector('.dialog-body').innerHTML=`<div class="dialog-head"><h2 id="dialog-title" tabindex="-1">${title}</h2><button class="icon-button" type="button" data-action="close" aria-label="关闭">${icon('close')}</button></div>${content}`;
  if (!dialog.open) dialog.showModal();
  (dialog.querySelector('textarea')??dialog.querySelector('h2')).focus();
}

dialog.addEventListener('close',()=>{if(lastFocus?.isConnected) lastFocus.focus();});
dialog.addEventListener('click',event=>{if(event.target===dialog) dialog.close();});


async function showTab(tab,{scroll=false}={}) {
  if (s.tab===tab&&!scroll) return;
  s.tab=tab;
  paint({focus:true,scroll});
  if (tab!=='share'||s.card) return;
  const id=s.identity;
  const request=s.cardRequest??makeFormCard(id,miniToolBuild?null:location.href);
  s.cardRequest=request;
  try {
    const card=await request;
    if (request!==s.cardRequest) return;
    s.card=card;
    const cardElement=main.querySelector('[data-card]');
    if(cardElement) cardElement.innerHTML=img(card,'含二维码的 Form Card');
  } catch {
    if (request!==s.cardRequest) return;
    s.cardRequest=null;
    if (s.tab==='share') main.querySelector('[data-card]').textContent='暂时无法预览卡片。';
  }
}

function updateResult(selector) {
  paint();
  if (selector) main.querySelector(selector)?.focus({preventScroll:true});
}

function updateMeetingPreview() {
  const preview=main.querySelector('[data-meeting-preview]');
  if (preview) preview.src=svgImageSource(meeting([s.identity,s.guest],s.meetingOptions));
}

function restoreInput(input) {
  const id=parseForm(input);
  const record=local.archive.find(r=>r.code===encode(id));
  if (dialog.open) dialog.close();
  showIdentity(id,record);
}

function readSharedLink() {
  const params=new URLSearchParams(location.hash.slice(1));
  if (!params.has('form')) return;
  try {
    const id=parseForm(location.href),record=local.archive.find(r=>r.code===encode(id));
    showIdentity(id,record,{clearLink:false});
  } catch (err) {
    openDialog('restore',err.message);
  }
}

function fieldError(form,message='') {
  const field=form.querySelector('textarea');
  field.setAttribute('aria-invalid',String(Boolean(message)));
  form.querySelector('.field-msg').textContent=message;
  if (message) field.focus();
}

async function copyText(text,buttonElement) {
  if (miniToolBuild) {
    const field=main.querySelector('#form-code');
    if (field) {field.focus();field.select();notify('已选中形状代码，请手动复制。');}
    return;
  }
  try {
    await copyToClipboard(text);
    const label=buttonElement.querySelector('span');
    const code=text===s.code;
    label.textContent=code?'已复制代码':'已复制链接';
    setTimeout(()=>{label.textContent=code?'复制代码':'复制链接';},2400);
  } catch {
    const field=main.querySelector('#form-code');
    if (text===s.code && field) {field.focus();field.select();notify('已选中代码，可手动复制。');}
    else {
      openDialog('restore');
      dialog.querySelector('#dialog-title').textContent='复制分享链接';
      const textarea=dialog.querySelector('textarea');
      textarea.value=text;
      textarea.select();
      dialog.querySelector('form button').hidden=true;
    }
  }
}

async function exportFile(action,target) {
  if (s.exporting||!s.identity) return;
  const {identity:id,state,official,format,guest,meetingOptions,code,caption}=s;
  const stickerFrame=phase=>{
    const image=official?qSticker(state,phase):personalFrame(id,state,phase);
    return caption?withStateCaption(image,state):image;
  };
  const label=target.querySelector('span');
  const initial=label.textContent;
  const prefix=`QingForm-${id.seed.toString(16).padStart(8,'0')}`;
  const progress=v=>{label.textContent=`生成中 ${Math.round(v*100)}%`;};
  s.exporting=true;
  target.disabled=true;
  label.textContent='生成中…';
  try {
    let svg,blob,name;
    if(action==='master-png') {svg=render(id);name='master.png';}
    if(action==='series-png'||action==='series-svg') {
      svg=renderSeries(s);
      name=`${format}.${action.endsWith('svg')?'svg':'png'}`;
    }
    if(action==='state-png'){svg=stickerFrame(0);name='state.png';}
    if(action==='state-gif'){
      blob=await gifBlob(stickerFrame,{transparent:true,onProgress:progress});
      name='state.gif';
    }
    if(action==='meeting-png'||action==='meeting-svg'){
      svg=meeting([id,guest],meetingOptions);
      name=`meeting.${action.endsWith('svg')?'svg':'png'}`;
    }
    if(action==='card-png'||(miniToolBuild&&action==='share-image')){svg=s.card??await makeFormCard(id,miniToolBuild?null:location.href);name='form-card.png';}
    if(!miniToolBuild&&action==='pack'){blob=await stickerPack(id,official,progress);name=official?'q-stickers.zip':'personal-stickers.zip';}
    if(!miniToolBuild&&action==='archive-file'){
      blob=new Blob([JSON.stringify({type:'QingForm Archive',version:1,code},null,2)],{type:'application/json'});
      name='archive.json';
    }
    blob??=!miniToolBuild&&name.endsWith('.svg')?svgBlob(svg):await svgPNG(svg,miniToolBuild?{maxSize:2560}:undefined);
    if (miniToolBuild&&action==='share-image') await shareMedia(blob);
    else await saveMedia(blob,`${prefix}-${name}`);
    const success=miniToolBuild?(action==='share-image'?'分享已发起':'已保存到相册'):'已开始下载';
    label.textContent=success;
    setTimeout(()=>{if(label.textContent===success)label.textContent=initial;},1800);
    if(action==='master-png')notify('恭喜，你现在有了一个可以合法复制的自己。');
  } catch (err) {
    notify(miniToolBuild&&action==='share-image'?'暂时无法打开分享。可以保存形状卡或手动复制代码。':err.message||'导出失败，请重试。');
    label.textContent=initial;
  }
  finally {
    s.exporting=false;
    target.disabled=false;
  }
}
root.addEventListener('click',event=>{
  const target=event.target.closest('button');
  if(!target) return;
  const {action,tab,subject,group,state,format,layout,meetingTheme,record,wallpaperSize,wallpaperBg}=target.dataset;
  if (record) {
    const row=local.archive.find(x=>x.code===record);
    if (row) {dialog.close();showIdentity(decode(row.code),row);}
    return;
  }
  if (tab) {if(tab!==s.tab)void showTab(tab,{scroll:true});return;}
  if (layout||meetingTheme) {
    const {meetingOptions}=s;
    if (layout) {
      meetingOptions.layout=layout;
      const [,label,width,height]=meetingLayouts.find(([id])=>id===layout);
      main.querySelector('.meeting-caption strong').textContent=label;
      main.querySelector('.meeting-caption span').textContent=`${width} × ${height}`;
    } else {
      meetingOptions.theme=meetingTheme;
    }
    target.closest('fieldset').querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed','false');
    target.setAttribute('aria-pressed','true');
    updateMeetingPreview();
    return;
  }
  for (const [name,value,update] of [
    ['subject',subject,()=>{s.official=subject==='official';}],
    ['group',group,()=>{s.group=Number(group);}],
    ['state',state,()=>{s.state=Number(state);}],
    ['format',format,()=>{s.format=format;}],
    ['wallpaper-size',wallpaperSize,()=>{s.wallpapers[s.format].size=Number(wallpaperSize);}],
    ['wallpaper-bg',wallpaperBg,()=>{s.wallpapers[s.format].bg=Number(wallpaperBg);}]
  ]) if (value!==undefined) {
    update();
    updateResult(`[data-${name}="${value}"]`);
    return;
  }
  if (action==='home') {clearSharedLink();page('home');return;}
  if (action==='meeting-swap') {
    s.meetingOptions.swap=!s.meetingOptions.swap;
    target.setAttribute('aria-pressed',String(s.meetingOptions.swap));
    updateMeetingPreview();
    return;
  }
  if (action==='start') {if(dialog.open)dialog.close();start();return;}
  if (action==='retake') {start();notify('又要重新做人了吗？');return;}
  if (action==='previous') {goBack();return;}
  if (action==='next') {void next();return;}
  if (action==='dismiss-joke') {closeQuizJoke();return;}
  if (action==='ack-joke') {
    clearTimeout(jokeTimer);
    jokePanel.querySelector('p').textContent='系统已收到你的确认。';
    target.disabled=true;
    jokeTimer=setTimeout(closeQuizJoke,1200);
    return;
  }
  if (action==='close') {dialog.close();return;}
  if (['about','history','restore'].includes(action)) {openDialog(action);return;}
  if (action==='show-share') {void showTab('share',{scroll:true});return;}
  if (action==='motion') {
    if (reduced.matches) {notify('当前设备设定为减少动态。');return;}
    const kind=dialog.open?dialog.dataset.kind:null;
    local.motion=!local.motion;
    saveProgress();
    header();
    if(kind) openDialog(kind);
    paint();
    root.querySelector(kind?'dialog [data-action="motion"]':'main [data-action="motion"]')?.focus({preventScroll:true});
    return;
  }
  if (action==='mascot'||action==='mascot-reset') {
    const taps=s.mascotTaps=action==='mascot'?Math.min(6,s.mascotTaps+1):0;
    const mascot=main.querySelector('.mascot');
    mascot.dataset.taps=taps;
    main.querySelector('.mascot-caption').textContent=mascotLines[taps];
    main.querySelector('.mascot-reset').hidden=taps===0;
    if(!taps)mascot.focus({preventScroll:true});
    return;
  }
  if (action==='reset-state') {s.state=null;updateResult('[data-subject][aria-pressed="true"]');return;}
  if (action==='collect') {
    const row=makeRecord(s.identity);
    saveRecord(local,row);
    s.record=row;
    if (!storageAvailable) notify(miniToolBuild?'未保存到小红书储存，请保管形状代码。':'本机保存失败，可以导出形状代码或档案。');
    else if(miniToolBuild) void waitForStorage().then(saved=>{if(saved)notify('已收藏到我的形状。');});
    else notify('已收藏到我的形状。');
    paint();
    return;
  }
  if (action==='copy-code') {void copyText(s.code,target);return;}
  if (!miniToolBuild&&action==='copy-link') {void copyText(formLink(s.identity,location.href),target);return;}
  if (action==='reading-jump') {
    const heading=document.getElementById(`reading-${target.dataset.chapter}`);
    heading?.focus({preventScroll:true});
    heading?.scrollIntoView({block:'start'});
    return;
  }
  const exportActions=miniToolBuild?['master-png','series-png','state-png','state-gif','meeting-png','card-png','share-image']:
    ['master-png','series-png','series-svg','state-png','state-gif','meeting-png','meeting-svg','card-png','pack','archive-file'];
  if (exportActions.includes(action)) {
    void exportFile(action,target);
  }
});

root.addEventListener('change',async event=>{
  const input=event.target;
  if(input.name==='answer'){
    const {answers,index}=local.draft;
    answers[index]=Number(input.value);
    if (miniToolBuild) main.querySelectorAll('.option').forEach(option=>option.classList.toggle('is-selected',option.contains(input)));
    saveProgress();
    main.querySelector('[data-action="next"]').disabled=false;
    updateQuizProgress();
  }
  if(input.name==='caption'){
    s.caption=input.checked;
    updateResult('[name="caption"]');
  }
  if(input.name==='seriesState'){
    s.seriesState=input.checked;
    updateResult('[name="seriesState"]');
  }
  if(input.name==='meetingNames'){
    s.meetingOptions.showNames=input.checked;
    updateMeetingPreview();
  }
  if(!miniToolBuild&&input.name==='archive'&&input.files[0]){
    const file=input.files[0];
    try {
      if(file.size>12000)throw Error('档案太大，请选择 QingForm 导出的 JSON 文件');
      const id=restoreArchive(await file.text());
      if (!dialog.open||dialog.dataset.kind!=='restore') return;
      restoreInput(encode(id));
    } catch(err){if(dialog.open&&dialog.dataset.kind==='restore') fieldError(dialog.querySelector('form'),err.message);}
  }
});

root.addEventListener('input',event=>{
  const input=event.target;
  const form=input.form;
  if(form?.dataset.form) fieldError(form);
  if(form?.dataset.form==='meeting') s.guestInput=input.value;
  if(input.name==='meetingTitle'){
    s.meetingOptions.title=input.value;
    updateMeetingPreview();
  }
});

root.addEventListener('submit',event=>{
  const form=event.target;
  if(!form.dataset.form)return;
  event.preventDefault();
  const input=form.elements.code.value.trim();
  try {
    if(!input)throw Error('请输入形状代码或链接');
    if(form.dataset.form==='restore'){restoreInput(input);return;}
    const guest=parseForm(input);
    s.guestInput=input;
    s.guest=guest;
    paint();
    main.querySelector('[data-layout][aria-pressed="true"]')?.focus({preventScroll:true});
  } catch(err){fieldError(form,err.message);}
});

root.addEventListener('keydown',event=>{
  if(s.page==='quiz' && event.target.name==='answer' && event.key==='Enter'){
    event.preventDefault();
    void next();
  }
});

function openApp() {
  const motionChanged=()=>{header();paint();};
  if (typeof reduced.addEventListener==='function') reduced.addEventListener('change',motionChanged);
  else if (typeof reduced.addListener==='function') reduced.addListener(motionChanged);
  header();
  paint();
  if (!miniToolBuild) {
    window.addEventListener('hashchange',readSharedLink);
    readSharedLink();
  }
}

if (miniToolBuild) {
  void preparePlatform(STORAGE_KEY,notify).then(()=>{
    Object.assign(local,loadLocal());
    openApp();
    if (!storageAvailable) notify('小红书储存暂不可用，本次答题可继续。');
  });
} else openApp();

