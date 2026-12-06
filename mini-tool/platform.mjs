export const miniToolBuild=true;

let clientVersion=null;
let stored=null;
let writable=false;
let writeQueue=Promise.resolve(false);
let reportStorageFailure=()=>{};

function sdk() {
  return window.xhs && window.xhs.miniTool;
}

function supports(method,minimum) {
  const bridge=sdk();
  return clientVersion!==null && clientVersion>=minimum && bridge && typeof bridge[method]==='function';
}

function versionOf(options) {
  const value=options && options.miniToolEnv && options.miniToolEnv.buildVersion;
  const build=Number(value);
  return /^[1-9]\d{6,}$/.test(String(value)) && Number.isSafeInteger(build)?Math.floor(build/1000):null;
}

function withDeadline(promise,ms) {
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('小红书接口响应超时')),ms);
    Promise.resolve(promise).then(
      value=>{clearTimeout(timer);resolve(value);},
      error=>{clearTimeout(timer);reject(error);}
    );
  });
}

function applyWindowInfo(info) {
  if (!info) return;
  const area=info.safeArea || {};
  const buttons=info.menuButtons || {};
  const visible=rect=>rect && rect.width>0 && rect.height>0 && Number.isFinite(rect.bottom);
  const actual=visible(buttons.capsule)?[buttons.capsule]:[buttons.back,buttons.me,buttons.share].filter(visible);
  const top=actual.reduce((edge,rect)=>Math.max(edge,rect.bottom+8),Number(area.top)||0);
  document.documentElement.style.setProperty('--container-content-top',top+'px');
  if (Number.isFinite(info.windowHeight) && Number.isFinite(area.bottom) && area.bottom>0) {
    document.documentElement.style.setProperty('--container-safe-bottom',Math.max(0,info.windowHeight-area.bottom)+'px');
  }
}

export async function preparePlatform(key,onStorageFailure) {
  reportStorageFailure=onStorageFailure;
  const flex=document.createElement('div');
  flex.style.cssText='display:flex;flex-direction:column;row-gap:1px;position:absolute;visibility:hidden';
  flex.appendChild(document.createElement('div'));
  flex.appendChild(document.createElement('div'));
  document.body.appendChild(flex);
  if (flex.scrollHeight===1) document.documentElement.classList.add('has-flex-gap');
  flex.remove();
  const xhs=window.xhs;
  const options=xhs && xhs.launchOptions;
  applyWindowInfo(options && options.miniToolEnv && options.miniToolEnv.windowInfo);
  clientVersion=versionOf(options);
  const bridge=sdk();
  if (clientVersion===null && bridge && typeof bridge.getLaunchOptions==='function') {
    try {
      const launch=await withDeadline(bridge.getLaunchOptions(),1800);
      clientVersion=versionOf(launch);
      applyWindowInfo(launch && launch.miniToolEnv && launch.miniToolEnv.windowInfo);
    } catch { /* Unknown versions cannot persist data. */ }
  }
  if (supports('getWindowInfo',9490)) {
    const refresh=async()=>{
      try { applyWindowInfo(await withDeadline(bridge.getWindowInfo(),1800)); }
      catch { /* CSS safe-area values and launch geometry remain available. */ }
    };
    let refreshTimer;
    window.addEventListener('resize',()=>{
      clearTimeout(refreshTimer);
      refreshTimer=setTimeout(refresh,120);
    });
    requestAnimationFrame(refresh);
  }
  if (!supports('getStorage',9460) || !supports('setStorage',9460)) return;
  try {
    const result=await withDeadline(bridge.getStorage({key}),2500);
    if (!result || result.errMsg!=='getStorage:ok') return;
    if (result.data!==null && result.data!=='') {
      if (typeof result.data!=='string') return;
      const archive=JSON.parse(result.data);
      if (!archive || typeof archive!=='object' || Array.isArray(archive)) return;
      stored=result.data;
    }
    writable=true;
  } catch { /* Keep prior storage untouched after an unreadable archive. */ }
}

export function readStored() {
  if (!writable) throw Error('小红书储存暂不可用');
  return stored;
}

export function writeStored(key,data) {
  if (!writable || new Blob([data]).size>1024*1024) throw Error('无法保存到小红书储存');
  writeQueue=writeQueue.then(async()=>{
    if (!writable) return false;
    try {
      const bridge=sdk();
      const saved=await withDeadline(bridge.setStorage({key,data}),4000);
      if (!saved || saved.errMsg!=='setStorage:ok') throw Error('储存未确认');
      stored=data;
      return true;
    } catch {
      writable=false;
      reportStorageFailure('小红书未确认保存，本次内容仍可查看。请先保管形状代码。');
      return false;
    }
  });
}

export function waitForStorage() {
  return writeQueue;
}

function toDataURL(blob) {
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result);
    reader.onerror=()=>reject(Error('无法读取生成的图片'));
    reader.readAsDataURL(blob);
  });
}

async function mediaSource(blob) {
  const data=await toDataURL(blob);
  const bridge=sdk();
  if (blob.size<=100*1024 || !bridge || typeof bridge.writeTempFile!=='function') return data;
  const temp=await bridge.writeTempFile({data});
  if (!temp || typeof temp.filePath!=='string' || !temp.filePath) throw Error('无法创建临时图片');
  return temp.filePath;
}

export async function saveMedia(blob) {
  const unified=supports('saveMediaToPhotosAlbum',9560);
  if (!unified && !supports('saveImageToPhotosAlbum',9420)) throw Error('当前小红书客户端无法保存相册');
  const bridge=sdk();
  const filePath=await mediaSource(blob);
  if (unified) {
    const saved=await bridge.saveMediaToPhotosAlbum({items:[{type:'image',filePath}]});
    if (!saved || !saved.results || !saved.results[0] || saved.results[0].errCode!==0) throw Error('相册保存未完成');
  } else {
    const saved=await bridge.saveImageToPhotosAlbum({filePath});
    if (!saved || saved.errMsg!=='saveImageToPhotosAlbum:ok') throw Error('相册保存未完成');
  }
}

export function canShareMedia() {
  return !!supports('share',9530);
}

export async function shareMedia(blob) {
  if (!canShareMedia()) throw Error('当前小红书客户端无法发起分享');
  const image_resource=await mediaSource(blob);
  await sdk().share({type:'image',image_resource});
}

export const copyToClipboard=undefined;
