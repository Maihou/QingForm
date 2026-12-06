import test from 'node:test';
import assert from 'node:assert/strict';
import library from '../src/form-reading.library.json' with {type:'json'};
import { buildReport } from '../src/form-reading-reference.mjs';
import { readForm } from '../src/form-reading.mjs';
import { createIdentity, GENES, LEGACY_QUESTION_BANK, mapping, QUESTION_BANK, questions, rng } from '../engine/core.mjs';
import { render, scene } from '../engine/render.mjs';
import { renderSeries, wallpaperColors } from '../src/series.mjs';

test('reading library corresponds to the active question bank and visual genes',()=>{
  assert.equal(library.source.bank,QUESTION_BANK);
  assert.equal(library.question_evidence.length,questions.length);
  questions.forEach((question,index)=>{
    const evidence=library.question_evidence[index];
    assert.equal(evidence.prompt,question.prompt);
    question.options.forEach((option,i)=>{
      assert.equal(evidence.options[i].label,option.label);
      assert.deepEqual(evidence.options[i].weights,{...option.traits,...option.creative});
    });
  });
  assert.deepEqual(library.visual_genes.map(gene=>gene.id),GENES);
  for (const gene of library.visual_genes) assert.deepEqual(gene.weights,mapping[gene.id]);
});

test('all 36 narrative results can be reached and cite only actual selections',()=>{
  let state=41967;
  const choice=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state>>>30;};
  const ids=new Set();
  for(let i=0;i<20000;i++){
    const answers=Array.from({length:24},choice);
    const report=buildReport(library,{answers});
    ids.add(report.archetypeId);
    assert.equal(report.sections.length,6);
    const {evidence}=report.sections[1];
    assert.equal(new Set(evidence.map(item=>item.questionId)).size,evidence.length);
    for (const item of evidence) {
      assert.equal(item.optionIndex,answers[item.questionId-1]);
      assert.equal(item.answer,questions[item.questionId-1].options[item.optionIndex].label);
    }
  }
  assert.equal(ids.size,36);
});

test('full and restored reports read actual scene data while older banks fall back',()=>{
  const answers=Array.from({length:24},(_,i)=>i%4);
  for (const version of [1,2]) {
    const {identity}=createIdentity(answers,8127,version);
    const finalScene=scene(identity);
    const restored=readForm(identity);
    assert.equal(restored.mode,'visual-only');
    assert.equal(restored.sections.length,1);
    const facts=restored.sections[0].visual.facts;
    const prototype=finalScene.nodes[0].prototype;
    assert.deepEqual(facts.map(f=>f.title),[
      library.scene_observations.families[Math.floor(prototype/5)].prototypes[prototype%5],
      library.scene_observations.layouts[finalScene.mode].name,
      library.scene_observations.palettes[finalScene.p.family].name
    ]);
    assert.equal(restored.sections[0].visual.allGenes.length,18);
    const report=readForm(identity,{answers,bank:QUESTION_BANK});
    assert.deepEqual(readForm(identity,{answers,bank:QUESTION_BANK,narrativeId:report.archetypeId,narrativeVersion:report.libraryVersion}),report);
    assert.equal(readForm(identity,{answers,bank:LEGACY_QUESTION_BANK}).reason,'unsupported-bank');
    assert.equal(readForm(identity,{answers,bank:QUESTION_BANK,narrativeId:'NR01',narrativeVersion:'old'}).reason,'unsupported-report');
  }
});

test('wallpaper conversion only changes the output canvas for either renderer',()=>{
  const random=rng(144190),answers=Array.from({length:24},()=>Math.floor(random()*4));
  for (const version of [1,2]) {
    const {identity}=createIdentity(answers,42,version);
    const original=render(identity,{format:'phone'});
    const data={identity,format:'phone',state:null,seriesState:false,wallpapers:{phone:{},desktop:{}}};
    assert.equal(renderSeries(data),original);
    data.wallpapers.phone={size:1,bg:1};
    const customized=renderSeries(data);
    assert.match(customized,/viewBox="0 0 1080 2400"/);
    assert.ok(customized.includes(`fill="${wallpaperColors(identity)[1][1]}"`));
    const foreground=original.replace(/^<svg[^>]*><rect[^>]*\/>|<\/svg>$/g,'');
    assert.ok(customized.includes(foreground));
    assert.equal(renderSeries({...data,format:'master'}),render(identity));
  }
});
