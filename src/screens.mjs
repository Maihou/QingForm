import { createIdentity, CURRENT_VERSION, questions, QUESTION_BANK, titles } from '../engine/core.mjs';
import { render, STATES, meeting } from '../engine/render.mjs';
import { meetingLayouts, meetingThemes, meetingTitleLimit } from '../engine/meeting-art.mjs';
import { qSticker, withStateCaption } from './output.mjs';
import { e, button, icon, img, heroArt, heroEye, quizProgress, quizParts, formingArt } from './ui.mjs';
import { questionArt } from './question-art.mjs';
import { readingView } from './reading-view.mjs';
import { renderSeries, wallpaperColors, wallpaperSizes } from './series.mjs';
import { miniToolBuild, canShareMedia } from './platform.mjs';

export const outputs=[
  ['master','原生作品','800 × 800'],['phone','手机壁纸','1080 × 1920'],['desktop','桌面壁纸','1920 × 1080'],
  ['avatar','头像','512 × 512'],['poster','分享海报','1080 × 1350'],['sticker','透明表情','512 × 512'],['pattern','平铺纹样','800 × 800']
];
const tabs=[['overview','形状解读报告'],['states','状态'],['series',miniToolBuild?'转换与保存':'转换与下载'],['meeting','形状合影'],['share','形状代码']];
const samples=[3981,123456,90139].map((seed,i)=>createIdentity(Array.from({length:24},(_,j)=>(j*(i+1)+Math.floor(j/3)+i)%4),seed,CURRENT_VERSION).identity);

export const mascotLines=['','嗯？','有事吗？','你最好是真的有事。','形状正在受到影响。','我现在有点扁。','好了。现在我是二维的了。'];

export function home(local,paused,taps=0) {
  const q=qSticker(null,0,!paused);
  return `<section class="hero">
    <div class="hero-copy">
      <h1 tabindex="-1">你是个<span class="hero-title-end"><span class="hero-accent">什么东西</span>？${heroEye()}</span></h1>
      <p class="hero-question"><span class="hero-or" lang="en">OR</span> 如果不使用语言，<span class="hero-question-end">你会是什么样子？</span></p>
      <p class="hero-description">通过一场关于选择、感受与形状的探索，将自己转化为一件独一无二的视觉作品。</p>
      <div class="hero-actions">${button(local.draft?'继续成形':'开始成形','start',{kind:'primary',glyph:'arrow',tail:true})}
        <div class="hero-secondary">${button('恢复形状','restore',{kind:'text'})}<p class="hero-meta">预计体验时间约 3 分钟</p></div>
      </div>
    </div>
    <div class="hero-stage">
      <div class="hero-scene">${heroArt()}
        <button class="mascot" type="button" data-action="mascot" data-taps="${taps}" aria-label="戳一下小Q">${img(q)}</button>
      </div>
      <span class="mascot-caption" role="status">${mascotLines[taps]}</span>
      <button type="button" class="mascot-reset" data-action="mascot-reset" ${taps?'':'hidden'}>恢复出厂形状</button>
      <button class="stage-motion" type="button" data-action="motion" aria-label="${paused?'允许动态':'暂停动态'}" title="${paused?'允许动态':'暂停动态'}">${icon(paused?'play':'pause')}</button>
    </div>
  </section>
  <section class="examples" id="examples" aria-labelledby="examples-title">
    <div class="section-head"><h2 id="examples-title">一个形状，许多种生活</h2><p>每件作品由回答生成，可以变成头像、壁纸和表情。</p></div>
    <div class="example-grid">${samples.map((id,i)=>`<figure>${img(render(id,{format:i===2?'pattern':'master'}),'示例：'+['个人母作品','个人母作品','平铺纹样'][i],'loading="lazy"')}<figcaption>${['个人母作品','个人母作品','平铺纹样'][i]}</figcaption></figure>`).join('')}</div>
  </section>`;
}

export function quizQuestion({answers,index}) {
  const q=questions[index],selected=answers[index];
  const staged=q.presentation??'standard';
  return `<div class="quiz-main ${staged}">
        <div class="quiz-prompt">
          <div class="quiz-prompt-measure" aria-hidden="true">${questions.map(({prompt})=>`<span>${e(prompt)}</span>`).join('')}</div>
          <h1 tabindex="-1" id="question">${e(q.prompt)}</h1>
        </div>
        <div class="options" role="radiogroup" aria-labelledby="question">
          ${q.options.map((o,i)=>`<label class="option${miniToolBuild&&selected===i?' is-selected':''}"><input type="radio" name="answer" value="${i}" ${selected===i?'checked':''}><span class="letter" aria-hidden="true">${'ABCD'[i]}</span><span>${e(o.label)}</span><span class="selected-icon">${icon('check')}</span></label>`).join('')}
        </div>
      </div>`;
}

export function quizControls({answers,index}) {
  const last=index===questions.length-1;
  return `${button(index===0?'返回首页':'上一题','previous',{glyph:'back'})}
    ${button(last?'生成我的形状':'下一题','next',{kind:'primary',glyph:'arrow',tail:true,disabled:answers[index]===null})}`;
}

export function quiz(draft,paused) {
  const count=draft.answers.filter(a=>a!==null).length;
  const {stage,caption,art}=quizProgress(count);
  return `<section class="quiz-shell">
    <div class="quiz-status"><span>第 <strong>${draft.index+1}</strong> / ${questions.length} 题</span><span data-quiz-count role="status">已答 ${count} 题</span></div>
    <div class="quiz-layout">
      <aside class="quiz-aside" data-stage="${stage}" data-motion="${paused?'off':'on'}" aria-label="小 Q 的答题进度">
        <div class="quiz-art">${art}</div>
        <div class="quiz-feedback"><p class="quiz-caption" role="status">${caption}</p><div class="quiz-parts" aria-hidden="true">${quizParts(count,questions.length)}</div></div>
      </aside>
      ${quizQuestion(draft)}
      <figure class="question-illustration">${questionArt(draft.index)}</figure>
    </div>
    <div class="quiz-controls">${quizControls(draft)}</div>
  </section>`;
}

export function generating(stage,paused) {
  return `<section class="generation" data-motion="${paused?'off':'on'}" data-stage="${stage}"><div class="generation-art">${formingArt(questions.length)}</div>
    <h1 tabindex="-1">形状正在成形</h1><p role="status">${generationCopy[stage]}</p>
  </section>`;
}

export const generationCopy=['正在将你转换为一种不需要上班的物质。','正在为你寻找合适的边角料。','正在忽略几何学的意见。'];

export function result(s) {
  const id=s.identity,[title,description]=titles[id.title],reading=s.reading;
  const nav=`<nav class="result-nav" aria-label="作品选项">${tabs.map(([key,name])=>`<button class="tab" type="button" data-tab="${key}" aria-current="${s.tab===key?'page':'false'}">${name}</button>`).join('')}</nav>`;
  let content='';
  if(s.tab==='overview') {
    const full=reading?.mode==='full', pending=!reading&&!s.readingError&&s.record?.answers&&s.record.bank===QUESTION_BANK;
    const master=render(id);
    content=`<div class="result-hero">
      <figure class="result-figure"><div class="art-panel">${img(master,`个人母作品：${title}`,'width="800" height="800"')}</div>
        ${full?`<figcaption>原生作品 <span>${e(title)}</span></figcaption>`:''}</figure>
      <div class="result-copy"><p class="result-eyebrow">你的内在形状是：</p>
        <h1 tabindex="-1">${e(full?reading.title:pending?'形状已成形':title)}</h1>
        <p class="result-description">${e(full?reading.sections[0].short:description)}</p>
        ${full?`<ul class="reading-tags" aria-label="关键词">${reading.sections[0].keywords.map(word=>`<li>${e(word)}</li>`).join('')}</ul>`:''}
        <div class="actions">${button(miniToolBuild?'保存母作品':'下载母作品','master-png',{kind:'primary',glyph:'download'})}${button('分享形状','show-share',{glyph:'link'})}</div>
        ${s.record?button('重新测试','retake',{kind:'text',glyph:'rotate'}):button('收藏这个形状','collect',{kind:'text',glyph:'box'})}
      </div>
    </div>${readingView(reading,s.readingError,id,master)}`;
  } else content=s.tab==='states'?states(s):s.tab==='series'?series(s):s.tab==='meeting'?meetingPanel(s):share(s);
  return `<section class="result">${nav}${content}</section>`;
}

function optionList(list,value,key) {
  return list.map(([id,name])=>`<button type="button" class="chip" data-${key}="${id}" aria-pressed="${String(id)===String(value)}">${name}</button>`).join('');
}

function states(s) {
  const chosen=STATES[s.state]?.name??'原生状态';
  const image=s.official?qSticker(s.state,0,!s.paused):render(s.identity,{format:'sticker',state:s.state,animated:!s.paused});
  const art=s.caption?withStateCaption(image,s.state):image;
  return `<div class="studio">
    <div class="preview-column"><div class="art-panel sticker-board">${img(art,chosen)}</div>
      <div class="preview-caption"><strong>${chosen}</strong>${button(s.paused?'允许动态':'暂停动态','motion',{kind:'text',glyph:s.paused?'play':'pause'})}</div></div>
    <div class="studio-controls"><h1 tabindex="-1">形状状态</h1><p>给形状换一个当下的表情或姿态，随时可以恢复原生状态。</p>
      <div class="switch" aria-label="表情对象">${optionList([['personal','我的形状'],['official','官方小Q']],s.official?'official':'personal','subject')}</div>
      <div class="switch group-switch" aria-label="状态分类">${optionList([[0,'精神'],[1,'情绪'],[2,'生活'],[3,'社交'],[4,'行动'],[5,'异常']],s.group,'group')}</div>
      <div class="state-grid" aria-label="选择状态">${optionList(STATES.slice(s.group*6,s.group*6+6).map(x=>[x.id,x.name]),s.state,'state')}</div>
      ${button('恢复原生状态','reset-state',{kind:'text',glyph:'rotate',disabled:s.state===null})}
      <label class="checkrow"><input name="caption" type="checkbox" ${s.caption?'checked':''} ${s.state===null?'disabled':''}>带上状态短语</label>
      <div class="actions export-actions">${button(miniToolBuild?'保存透明 PNG':'透明 PNG','state-png',{kind:'primary',glyph:'download'})}${button(miniToolBuild?'保存循环 GIF':'循环 GIF','state-gif',{glyph:'download'})}${miniToolBuild?'':button('全部 36 张','pack',{glyph:'box'})}</div>
    </div>
  </div>`;
}

function series(s) {
  const [,name,defaultDims]=outputs.find(([key])=>key===s.format);
  const sizes=Object.prototype.hasOwnProperty.call(wallpaperSizes,s.format)?wallpaperSizes[s.format]:null;
  const {size=0,bg=0}=s.wallpapers[s.format]??{};
  const dims=sizes?sizes[size].slice(1).join(' × '):defaultDims;
  return `<div class="studio">
    <div class="preview-column"><div class="art-panel series-board ${s.format==='sticker'?'sticker-board':''}" data-size="${s.format}">${img(renderSeries(s),name)}</div>
        <div class="preview-caption"><strong>${name}</strong><span>${dims}</span></div></div>
    <div class="studio-controls"><h1 tabindex="-1">${miniToolBuild?'转换与保存':'转换与下载'}</h1><p>${miniToolBuild?'选择画幅，预览并保存到相册。':'选择画幅，预览并下载你的形状。'}</p>
    <div class="state-grid format-grid" aria-label="选择画幅">${optionList(outputs.map(([key,label])=>[key,label]),s.format,'format')}</div>
    ${sizes?`<fieldset class="wallpaper-setting"><legend>壁纸比例</legend>
      <div class="state-grid">${optionList(sizes.map(([label],index)=>[index,label]),size,'wallpaper-size')}</div></fieldset>
      <fieldset class="wallpaper-setting"><legend>背景色</legend>
      <div class="state-grid">${wallpaperColors(s.identity).map(([label,color],index)=>`<button type="button" class="chip wallpaper-color" data-wallpaper-bg="${index}" aria-pressed="${index===bg}"><span aria-hidden="true" style="--swatch:${color}"></span>${label}</button>`).join('')}</div></fieldset>`:''}
    <label class="checkrow"><input name="seriesState" type="checkbox" ${s.seriesState?'checked':''} ${s.state===null||s.format==='master'?'disabled':''}>沿用当前个人状态</label>
    <div class="actions export-actions">${button(miniToolBuild?'保存 PNG':'下载 PNG','series-png',{kind:'primary',glyph:'download'})}${miniToolBuild?'':button('下载 SVG','series-svg',{glyph:'download'})}</div></div>
  </div>`;
}

function meetingPanel(s) {
  const {layout,theme,title,showNames,swap}=s.meetingOptions;
  const [,layoutName,w,h]=meetingLayouts.find(([id])=>id===layout);
  return `<div class="studio">
    <div class="preview-column">${s.guest?`<div class="art-panel meeting-board">${img(meeting([s.identity,s.guest],s.meetingOptions),'形状合影','data-meeting-preview')}</div>
    <div class="preview-caption meeting-caption"><strong>${layoutName}</strong><span>${w} × ${h}</span></div>`:`
    <div class="art-panel blank-art"><svg viewBox="0 0 250 170" aria-hidden="true"><circle cx="92" cy="83" r="59" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="160" cy="89" r="59" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 6"/><path d="M159 73v32m-16-16h32" stroke="currentColor" stroke-width="2"/></svg><p>等待另一种形状</p></div>`}</div>
    <div class="studio-controls"><h1 tabindex="-1">形状合影</h1><p>${s.guest?'两种不明物质成功会面。目前尚未发生排异反应。':'拿到对方的 Form Code 或分享链接后，就可以让两个形状见面。'}</p>
      ${s.guest?'<details class="meeting-guest"><summary>更换合影对象</summary>':''}
      <form data-form="meeting" novalidate><label for="meeting-code">对方的代码或链接</label><textarea id="meeting-code" name="code" rows="3" maxlength="2048" placeholder="QF2-…" required>${e(s.guestInput)}</textarea><p class="field-msg" role="alert"></p>
      <button class="btn btn-primary" type="submit">${s.guest?'应用新对象':'生成合影'}${icon('arrow')}</button></form>
      ${s.guest?'</details>':''}
      ${s.guest?`<div class="meeting-settings">
        <fieldset class="wallpaper-setting"><legend>版式</legend>
          <div class="state-grid">${optionList(meetingLayouts,layout,'layout')}</div>
        </fieldset>
        <fieldset class="wallpaper-setting"><legend>画布底色</legend>
          <div class="state-grid">${meetingThemes.map(([id,name,color])=>`<button type="button" class="chip wallpaper-color" data-meeting-theme="${id}" aria-pressed="${theme===id}"><span aria-hidden="true" style="--swatch:${color}"></span>${name}</button>`).join('')}</div>
        </fieldset>
        <label for="meeting-title">合影标题</label>
        <input id="meeting-title" name="meetingTitle" type="text" maxlength="${meetingTitleLimit}" placeholder="两种不明物质成功会面" value="${e(title)}">
        <div class="meeting-options">
          <label class="checkrow"><input name="meetingNames" type="checkbox" ${showNames?'checked':''}>显示形状名称</label>
          <button type="button" class="chip" data-action="meeting-swap" aria-pressed="${swap}">交换形状顺序</button>
        </div>
      </div>
      <div class="actions export-actions">${button(miniToolBuild?'保存合影':'合影 PNG','meeting-png',{kind:'primary',glyph:'download'})}${miniToolBuild?'':button('合影 SVG','meeting-svg',{glyph:'download'})}</div>`:''}
    </div>
  </div>`;
}

function share(s) {
  return `<div class="studio">
    <div class="preview-column"><div class="art-panel card-preview" data-card>${s.card?img(s.card,'含二维码的 Form Card'):'<p>正在制作形状卡</p>'}</div></div>
    <div class="studio-controls"><h1 tabindex="-1">形状代码</h1><p>请妥善保管你的形状。毕竟重新做人还是挺麻烦的。</p>
      <label for="form-code">Form Code</label><input class="code" id="form-code" name="form-code" readonly value="${e(s.code)}">
      <div class="actions">${button(miniToolBuild?'选中代码':'复制代码','copy-code',{kind:'primary',glyph:'copy'})}${miniToolBuild?'':button('复制链接','copy-link',{glyph:'link'})}</div>
      <p class="share-note">任何持有代码的人都可以恢复作品。代码不含原始作答。</p>
      <div class="actions export-actions">${button(miniToolBuild?'保存形状卡':'二维码卡片','card-png',{glyph:'download'})}${miniToolBuild?(canShareMedia()?button('分享形状卡','share-image',{glyph:'link'}):''):button('本地档案','archive-file',{glyph:'box'})}</div>
    </div>
  </div>`;
}
