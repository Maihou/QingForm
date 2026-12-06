import {createHash} from 'node:crypto';import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createIdentity,encode,decode,score,questions,GENES,rng,explain,LEGACY_QUESTION_BANK,questionsForBank} from '../engine/core.mjs';import {render,scene,meeting,STATES,prototypes,palette} from '../engine/render.mjs';
test('V2 bank matches the approved transcript in wording, punctuation and order',()=>{
  assert.deepEqual(questions,JSON.parse(readFileSync(new URL('../engine/questions.json',import.meta.url))));
  assert.equal(questions.length,24);
  const approved=questions.map(({id,prompt,options})=>({id,prompt,options:options.map(({label})=>label)}));
  assert.equal(createHash('sha256').update(JSON.stringify(approved)).digest('hex'),
    '379609df76fe7e49e46f6d39e44ef3d22712bb8509b147ad7fa8852a2226b87d');
  const anchors={O:0,C:0,E:0,A:0,N:0},kinds={trait:0,creative:0,easter:0};
  for (const [index,q] of questions.entries()) {
    assert.equal(q.id,index+1);
    assert.equal(q.options.length,4);
    kinds[q.kind]++;
    if (q.kind==='trait') {
      const axes=Object.keys(q.options[0].traits);
      assert.equal(axes.length,1);
      anchors[axes[0]]++;
      for (const o of q.options) {
        assert.deepEqual(Object.keys(o.traits),axes);
        assert.deepEqual(o.creative,{});
      }
    } else for (const o of q.options) {
      assert.deepEqual(o.traits,{});
      assert.ok(Object.keys(o.creative).length);
    }
    for (const o of q.options) {
      for(const v of Object.values({...o.traits,...o.creative})) assert.ok(Number.isFinite(v)&&Math.abs(v)<=1);
    }
  }
  assert.deepEqual(anchors,{O:3,C:3,E:3,A:3,N:3});
  assert.deepEqual(kinds,{trait:15,creative:6,easter:3});
});

test('trait ranges, creative isolation, legacy scoring and invalid answers',()=>{
  const get=sign=>questions.map(q=>{
    if(q.kind!=='trait')return 0;
    const values=q.options.map(o=>Object.values(o.traits)[0]);
    return values.indexOf(sign===1?Math.max(...values):Math.min(...values));
  });
  const high=get(1),low=get(-1);
  for(const [axis,value] of Object.entries(score(high).traits))assert.ok(value>score(low).traits[axis]);
  const alt=high.map((v,i)=>questions[i].kind==='trait'?v:3);
  assert.deepEqual(score(high).traits,score(alt).traits);
  assert.notDeepEqual(score(high).creative,score(alt).creative);
  assert.notEqual(questionsForBank(LEGACY_QUESTION_BANK)[0].prompt,questions[0].prompt);
  assert.notDeepEqual(score(high,LEGACY_QUESTION_BANK),score(high));
  for(const bad of [[],Array(24).fill(4),Array(24).fill(NaN),null])assert.throws(()=>score(bad));
});

test('1000 identities, protocol, deterministic SVG, color validity, and state immutability',()=>{const r=rng(422),seen=new Set();for(let i=0;i<1000;i++){const answers=Array.from({length:24},()=>Math.floor(r()*4));const {identity:id}=createIdentity(answers,i);assert.equal(id.genes.length,GENES.length);const code=encode(id);assert.deepEqual(decode(code),id);assert.equal(encode(decode(code)),code);assert.equal(render(id),render(decode(code)));assert.equal(render(id),render(createIdentity(answers,i).identity));seen.add(code);const old=JSON.stringify(id);for(const c of [...palette(id).colors,palette(id).bg])assert.match(c,/^#[a-f0-9]{6}$/);const s=render(id,{format:'sticker',state:i%36});assert.ok(!/NaN|undefined|Infinity|<script/i.test(s));assert.equal(JSON.stringify(id),old);assert.equal(explain(createIdentity(answers,i)).length,5);}assert.equal(seen.size,1000);});
test('all 36 state recipes, seven formats, extreme genes and meeting',()=>{assert.equal(STATES.length,36);assert.equal(prototypes.flat().length,30);for(const v of [0,255]){let id={version:1,seed:987,genes:Array(18).fill(v),title:0};const old=render(id);const out=new Set();for(const s of STATES){const svg=render(id,{state:s.id});assert.match(svg,/^<svg/);assert.ok(!/NaN|undefined|Infinity/.test(svg));out.add(svg);}assert.ok(out.size>=32);for(const format of ['master','phone','desktop','avatar','sticker','poster','pattern'])assert.match(render(id,{format}),/^<svg/);assert.equal(render(id),old);assert.match(meeting([id,decode(encode(id))]),/^<svg/);}});
test('malformed codes rejected and bad parameters fail closed',()=>{const id=createIdentity(Array(24).fill(0),123).identity,code=encode(id);for(const bad of ['',code.slice(0,-1),code.replace('QF1','QF2'),code.slice(0,9)+'!'+code.slice(10),code.slice(0,10)+(code[10]==='A'?'B':'A')+code.slice(11),'X'.repeat(300)])assert.throws(()=>decode(bad));assert.throws(()=>encode({...id,genes:Array(18).fill(-1)}));assert.throws(()=>render(id,{state:36}));assert.throws(()=>meeting([id]));});
import {formLink,parseForm} from '../engine/exports.mjs';
test('share links and sparse arrays',()=>{let id=createIdentity(Array(24).fill(2),777).identity;assert.deepEqual(parseForm(formLink(id,'https://example.invalid/qingform/')),id);assert.deepEqual(parseForm(encode(id)),id);assert.throws(()=>parseForm('https://example.invalid/#form=bad'));assert.throws(()=>score(new Array(24)));assert.throws(()=>encode({...id,genes:new Array(18)}));assert.match(render(id,{animated:true}),/prefers-reduced-motion/);});
