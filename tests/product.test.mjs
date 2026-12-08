import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {createIdentity,CURRENT_VERSION,QUESTION_BANK,LEGACY_QUESTION_BANK,encode,decode,questions,rng} from '../engine/core.mjs';
import {render,scene,STATES,meeting} from '../engine/render.mjs';
import {brandIcon,logo} from '../engine/brand.mjs';
import {parseForm,formLink} from '../engine/exports.mjs';
import {loadLocal,writeLocal} from '../src/storage.mjs';

const LEGACY='QF1-040KA-AAPAJ-1W18E-2ZZCV-7HVKS-T4JBD-4JJTZ-CE16W-VR';
test('frozen V1 fixture restores the original SVG bytes',()=>{
  const svg=render(decode(LEGACY));
  assert.equal(createHash('sha256').update(svg).digest('hex'),'0dcb8270201738b432c6fa672b2afda9e73ec8983a16961f0ae5db78e492350c');
});

test('question-bank change preserves old artwork and its answer provenance',()=>{
  const previous=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  const draft={answers:[0,...Array(23).fill(null)],index:1};
  let raw=JSON.stringify({draft,archive:[{code:LEGACY,origin:'local',answers:Array(24).fill(0)}]});
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>raw,setItem:(_,value)=>{raw=value;}}});
  try {
    const local=loadLocal();
    assert.equal(local.draft,null);
    assert.deepEqual(local.legacyDraft,{...draft,bank:LEGACY_QUESTION_BANK});
    assert.equal(local.archive[0].code,LEGACY);
    assert.equal(local.archive[0].bank,LEGACY_QUESTION_BANK);
    assert.deepEqual(local.archive[0].answers,Array(24).fill(0));
    local.draft={...draft,bank:QUESTION_BANK};
    assert.equal(writeLocal(local),true);
    assert.deepEqual(loadLocal(),local);
  }finally{
    if(previous)Object.defineProperty(globalThis,'localStorage',previous);
    else delete globalThis.localStorage;
  }
});

test('V2 identity, fragment, state immutability and art grammar variation',()=>{
  const r=rng(9814), families=new Set(), palette=new Set(), modes=new Set();
  for(let n=0;n<140;n++){
    const answers=questions.map(()=>Math.floor(r()*4));
    const {identity:id}=createIdentity(answers,4294967150+n,CURRENT_VERSION);
    const code=encode(id),svg=render(id);
    assert.match(code,/^QF2-/);
    assert.equal(svg,render(parseForm(formLink(id,'https://example.test/qingform/?campaign=1'))));
    assert.throws(()=>decode(code.replace('QF2','QF1')),/版本/);
    assert.throws(()=>decode(code.slice(0,-1)+'Z'));
    assert.doesNotMatch(svg,/NaN|undefined|Infinity|<script/i);
    const map=scene(id);
    families.add(Math.floor(map.nodes[0].prototype/5));
    palette.add(map.p.family);
    modes.add(map.mode);
    assert.notEqual(render(id,{format:'sticker',state:n%36}),svg);
    assert.equal(render(id),svg);
  }
  assert.equal(families.size,6);
  assert.equal(modes.size,8);
  assert.ok(palette.size>=7);
});

test('36 reversible poses, extremes, and five mixed-generation meeting layouts',()=>{
  for(const v of [0,255]) {
    const id={version:CURRENT_VERSION,seed:69675,genes:Array(18).fill(v),title:2};
    const states=STATES.map(({id:state})=>render(id,{format:'sticker',state}));
    assert.ok(new Set(states).size>=34);
    for(const format of ['master','phone','desktop','avatar','sticker','poster','pattern']) {
      for(const state of [null,30,33,35]) assert.doesNotMatch(render(id,{format,state}),/NaN|undefined|Infinity|<script/i);
    }
    const mixed=['orbit','portrait','contact','postcard','strip'].map(layout=>meeting([decode(LEGACY),id],{layout}));
    assert.equal(new Set(mixed).size,5);
    for(const art of mixed) assert.match(art,/两种不明物质成功会面/);
  }
});

test('brand paths preserve original reference and two eye counters in o',()=>{
  const source=readFileSync(new URL('../docs/brand/assets/q-original.svg',import.meta.url),'utf8');
  const icon=brandIcon();
  for(const d of [...source.matchAll(/ d="([^"]+)"/g)].map(m=>m[1]))assert.ok(icon.includes(d));
  for(const ellipse of source.matchAll(/<ellipse[^>]+\/>/g))assert.ok(icon.includes(ellipse[0]));
  const logoArt=logo({animated:true});
  assert.match(logoArt,/translate\(187 48\)/);
  assert.match(logoArt,/prefers-reduced-motion/);
  assert.match(logoArt,/aria-label="QingForm"/);
  for(const version of [1,CURRENT_VERSION]){
    const id=createIdentity(Array(24).fill(0),69675,version).identity;
    const poster=render(id,{format:'poster'});
    assert.match(poster,/viewBox="0 0 1080 1350"/);
    assert.match(poster,/aria-label="QingForm"[\s\S]*translate\(187 48\)/);
    assert.doesNotMatch(poster,/>QingForm<\/text>/);
  }
});
