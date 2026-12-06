import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { unzipSync, zipSync } from 'fflate';
import { build } from 'vite';

const base=new URL('../',import.meta.url);
const output=new URL('dist-minitool/',base);
const site=new URL('site/',output);
const {version}=JSON.parse(await readFile(new URL('package.json',base),'utf8'));
const supported=new Set(['.html','.css','.js','.png','.jpg','.jpeg','.gif','.webp','.svg','.woff','.woff2','.json']);
const forbidden=[
  ['联网 API',/\bfetch\s*\(|\b(?:XMLHttpRequest|WebSocket|EventSource|RTCPeerConnection)\b/],
  ['浏览器存储',/\b(?:localStorage|sessionStorage|indexedDB|caches)\b/],
  ['浏览器剪贴板',/\bnavigator\.clipboard\b|\.execCommand\s*\(/],
  ['下载及站外跳转',/\.download\s*=|target\s*=\s*["']_blank|\bwindow\.(?:open|prompt)\s*\(|\blocation\.(?:href\s*=|assign\s*\()/],
  ['敏感浏览器能力',/\bnavigator\.(?:geolocation|bluetooth|usb|hid|serial|getBattery|connection|credentials|locks|serviceWorker|storage)|\b(?:getDisplayMedia|enumerateDevices|requestFullscreen|DeviceMotionEvent|DeviceOrientationEvent)\b/],
  ['Worker 与动态执行',/\b(?:Worker|SharedWorker|ServiceWorker|WebAssembly)\b|\beval\s*\(|\bnew\s+Function\s*\(/],
  ['模块加载',/\bimport\s*\(|\bimport\.meta\b|(?:^|\n)\s*(?:import|export)\s/],
  ['不支持的标签和事件',/<(?:iframe|object|base)\b|\son[a-z]+\s*=\s*["']|javascript\s*:/i]
];

async function readEntries(directory,prefix='') {
  const result={};
  const entries=await readdir(directory,{withFileTypes:true});
  for(const entry of entries.sort((a,b)=>a.name.localeCompare(b.name))) {
    const name=prefix+entry.name;
    assert.ok(!entry.name.startsWith('.')&&!entry.isSymbolicLink(),name);
    if(entry.isDirectory()) {
      assert.notEqual(entry.name,'node_modules');
      Object.assign(result,await readEntries(new URL(entry.name+'/',directory),name+'/'));
    } else {
      assert.ok(entry.isFile()&&supported.has(posix.extname(name)),name);
      result[name]=await readFile(new URL(entry.name,directory));
    }
  }
  return result;
}

function checkReference(files,ref,owner) {
  if (/^(?:#|data:)/.test(ref)) return;
  assert.ok(!/^(?:[a-z]+:|\/)/i.test(ref),owner+' has an external or absolute resource: '+ref);
  const file=posix.normalize(posix.join(posix.dirname(owner),ref.split(/[?#]/)[0]));
  assert.ok(Object.hasOwn(files,file),owner+' references a missing file: '+file);
}

function audit(files) {
  assert.deepEqual(Object.keys(files).filter(name=>name.endsWith('.html')),['index.html']);
  const html=files['index.html'].toString('utf8');
  assert.match(html,/<!doctype html>/i);
  assert.match(html,/<html lang="zh-CN"/);
  assert.match(html,/<meta charset="UTF-8">/i);
  assert.match(html,/width=device-width, initial-scale=1\.0, viewport-fit=cover/);
  assert.match(html,/<h1>[^<]+<\/h1>/);
  assert.doesNotMatch(html,/type\s*=\s*["']module|http-equiv\s*=\s*["']content-security-policy/i);
  const scripts=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  assert.equal(scripts.length,1);
  assert.match(scripts[0][1],/\bsrc="\.\/app\.js"/);
  assert.equal(scripts[0][2].trim(),'');
  let textBytes=0;
  for(const [name,buffer] of Object.entries(files)) {
    if(!/\.(?:js|css|html|json|svg)$/.test(name)) continue;
    const source=buffer.toString('utf8');
    if(!name.endsWith('.svg')) textBytes+=buffer.length;
    assert.ok(buffer.length<=2*1024*1024,name+' exceeds the single text file budget');
    if(/\.(?:html|js)$/.test(name)) for(const [label,regex] of forbidden) {
      assert.doesNotMatch(source,regex,name+' contains '+label);
    }
    if(name.endsWith('.html')) for(const [,ref] of source.matchAll(/\b(?:src|href)="([^"]+)"/g)) checkReference(files,ref,name);
    if(name.endsWith('.css')) for(const [,ref] of source.matchAll(/url\(\s*["']?([^)'"]+)["']?\s*\)/g)) checkReference(files,ref,name);
    if(name.endsWith('.js')) for(const [,ref] of source.matchAll(/["'](?:\.\/)?(critical\/[a-z\d_-]+\.(?:svg|png|woff2))["']/gi)) checkReference(files,ref,name);
    for(const [,base64] of source.matchAll(/data:[^,\s]{1,80};base64,([a-z\d+/=]+)/gi)) {
      assert.ok(Buffer.from(base64,'base64').length<=100*1024,name+' embeds a large static asset');
    }
  }
  assert.ok(textBytes<=5*1024*1024);
  execFileSync(process.execPath,['--check',fileURLToPath(new URL('app.js',site))],{stdio:'inherit'});
  return textBytes;
}

await build({configFile:fileURLToPath(new URL('vite.config.mjs',import.meta.url))});
const files=await readEntries(site);
const textBytes=audit(files);
const packageBytes=zipSync(files,{level:9});
assert.ok(packageBytes.length<=10*1024*1024,'ZIP exceeds hard limit of 10 MiB');
const bundled=unzipSync(packageBytes);
assert.equal(Object.keys(bundled).length,Object.keys(files).length);
for(const [name,buffer] of Object.entries(files)) assert.ok(buffer.equals(Buffer.from(bundled[name])),name);
const zip=new URL(`QingForm-Xiaohongshu-${version}.zip`,output);
await writeFile(zip,packageBytes);
console.log(JSON.stringify({
  zip:fileURLToPath(zip),files:Object.keys(files).length,bytes:packageBytes.length,textBytes,
  sha256:createHash('sha256').update(packageBytes).digest('hex')
},null,2));
