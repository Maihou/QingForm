import { score } from '../engine/core.mjs';
import { describeGenes } from './reading-genes.mjs';

const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x));
const average=a=>a.reduce((s,x)=>s+x,0)/a.length;
export function scoreAnswers(lib,answers,bank='conversation-v2'){
  if(bank!==lib.source.bank)throw new Error('不支持的题库版本；不能用当前文案解释其他版本的原始作答');
  const {traits,creative}=score(answers,bank);
  return {...traits,...creative};
}
export function selectArchetype(lib,score){
  const c=lib.match_config;
  if(c.dimension_order.some(k=>!Number.isFinite(score[k])||score[k]<0||score[k]>1))throw new Error('无效输入倾向');
  const z=k=>clamp((score[k]-c.mean[k])/c.sd[k],-c.z_clip,c.z_clip);
  const directional=t=>z(t.dimension)*t.direction;
  let best=lib.archetypes.find(a=>a.match.fallback),bestValue=-Infinity;
  for(const a of lib.archetypes){
    if(a.match.fallback)continue;
    const p=a.match.primary,s=a.match.secondary, v=p.map(directional);
    if(p.some(t=>(score[t.dimension]-.5)*t.direction<c.raw_min_margin)||Math.min(...v)<c.minimum_primary_z||Math.max(...v)<c.minimum_best_primary_z)continue;
    const val=c.mean_weight*average(v)+c.min_weight*Math.min(...v)+(s.length?c.secondary_weight*average(s.map(directional)):0)+c.third_primary_bonus*(p.length-2);
    if(val>=c.minimum_score&&val>bestValue){best=a;bestValue=val;}
  }
  return best;
}
function readVisual(lib,identity,scene={}){
  if(!identity||![1,2].includes(identity.version)||!Array.isArray(identity.genes)||identity.genes.length!==18||identity.genes.some(v=>!Number.isInteger(v)||v<0||v>255))return null;
  const facts=[];
  let descriptions={};
  if(scene.nodes?.length){
    const prototype=scene.nodes[0].prototype;
    const family=lib.scene_observations.families[Math.floor(prototype/5)];
    const layout=lib.scene_observations.layouts[scene.mode];
    const palette=lib.scene_observations.palettes[scene.p.family];
    facts.push({kind:'family',title:family.prototypes[prototype%5],body:family.description},
      {kind:'layout',title:layout.name,body:layout.description},
      {kind:'palette',title:palette.name,body:palette.description,colors:[scene.p.bg,...scene.p.colors]});
    descriptions=describeGenes(scene,identity.version,layout.name);
  }
  const allGenes=lib.visual_genes.map(({id,name,bands},i)=>{
    const [lo,hi]=lib.match_config.gene_band_thresholds;
    const value=identity.genes[i]/255;
    return {id,name,text:descriptions[id]??bands[value<lo?'low':value>hi?'high':'middle']};
  });
  return {facts,allGenes};
}
function pickEvidence(lib,answers,a,score){
  const primary=a.match.primary;
  const remaining=lib.match_config.dimension_order.slice().sort((k,l)=>Math.abs(score[l]-.5)-Math.abs(score[k]-.5)).filter(k=>Math.abs(score[k]-.5)>.025);
  const order=[...new Set([...primary.map(t=>t.dimension),...remaining])];
  const seen=new Set(),out=[];
  for(const k of order){
    const direction=primary.find(t=>t.dimension===k)?.direction??Math.sign(score[k]-.5);
    const candidate=lib.question_evidence.map(q=>({q,o:q.options[answers[q.id-1]]})).filter(({q,o})=>!seen.has(q.id)&&(o.weights[k]??0)*direction>0).sort((x,y)=>Math.abs(y.o.weights[k])-Math.abs(x.o.weights[k])||x.q.id-y.q.id)[0];
    if(!candidate)continue;
    const {q,o}=candidate;seen.add(q.id);
    out.push({questionId:q.id,prompt:q.prompt,optionIndex:o.index,answer:o.label,observation:o.observation,dimension:k,weight:o.weights[k],relatedGenes:lib.visual_genes.filter(g=>Object.prototype.hasOwnProperty.call(g.weights,k)&&g.id!=='Hue').sort((a,b)=>Math.abs(b.weights[k])-Math.abs(a.weights[k])).slice(0,2).map(g=>g.name)});
    if(out.length===4)break;
  }
  return out;
}
export function buildReport(lib,{answers,bank='conversation-v2',identity,scene,archetypeId}={}){
  const visual=readVisual(lib,identity,scene);
  const full=Array.isArray(answers)&&bank===lib.source.bank;
  if(!full){
    return {mode:'visual-only',reason:bank!==lib.source.bank?'unsupported-bank':'no-original-answers',notice:'此报告仅恢复作品的视觉身份。原始作答不在 Form Code 中，因此不补写性格、行为或情境解读。',sections:[{id:2,title:'你的形状构成',visual}],libraryVersion:lib.version};
  }
  const score=scoreAnswers(lib,answers,bank);
  const a=lib.archetypes.find(candidate=>candidate.id===archetypeId)??selectArchetype(lib,score);
  const evidence=pickEvidence(lib,answers,a,score);
  const byId=id=>lib.compound_library.find(x=>x.id===id);
  const compound=a.compound_ids.map(byId);
  // Add at most one reusable compound only when ALL its conditions are supported and
  // it covers two dimensions different from the archetype's primary pair. No fallback augmentation.
  if(!a.match.fallback){
    const base=new Set(a.match.primary.map(t=>t.dimension));
    const extra=lib.compound_library.filter(c=>c.archetype_id===null&&c.required.every(t=>!base.has(t.dimension)&&(score[t.dimension]-.5)*t.direction>=.065)).map(c=>({c,strength:average(c.required.map(t=>(score[t.dimension]-.5)*t.direction))})).sort((x,y)=>y.strength-x.strength||x.c.id.localeCompare(y.c.id))[0];
    if(extra)compound.push(extra.c);
  }
  const situations=a.situation_ids.map(id=>lib.situation_library.find(x=>x.id===id));
  // At most one additional actual-answer situation, distinct from section 2's cited questions.
  const cited=new Set(evidence.map(e=>e.questionId));
  const observed=lib.question_evidence.map(q=>({q,o:q.options[answers[q.id-1]]})).filter(({q,o})=>!cited.has(q.id)&&q.kind==='trait'&&Object.values(o.weights).some(v=>Math.abs(v)>=.55)).sort((x,y)=>Math.max(...Object.values(y.o.weights).map(Math.abs))-Math.max(...Object.values(x.o.weights).map(Math.abs))||x.q.id-y.q.id)[0];
  if(observed)situations.push({id:'answer-'+observed.q.id,title:observed.q.prompt,body:'你选择了「'+observed.o.label+'」。'+observed.o.observation,mode:'actual_answer'});
  return {mode:'full',libraryVersion:lib.version,archetypeId:a.id,title:a.title,notice:'基于本次趣味情境选择的艺术解读；不是标准心理量表或诊断。情境与建议是可能的联想，不是已发生的事实。',sections:[
    {id:1,title:'你的形状',short:a.short,keywords:a.keywords,body:a.base},
    {id:2,title:'你为什么长成这样',evidence,visual,notice:'作答影响视觉基因，基因参与带权重的生成规则。具体轮廓、配色与位置还由固定种子和布局筛选共同决定。'},
    {id:3,title:'你的内部构造',modules:compound.map(({id,title,body})=>({id,title,body}))},
    {id:4,title:'一个形状，许多种生活',notice:'以下为可能的生活情境想象，并非对真实经历的判断。',situations:situations.map(({id,title,body,mode})=>({id,title,body,mode}))},
    {id:5,title:'形状的另一面',heading:a.shadow.title,body:a.shadow.body},
    {id:6,title:'你的形状使用说明书',items:a.manual}
  ]};
}
