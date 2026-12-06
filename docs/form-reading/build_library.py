from pathlib import Path
import json, collections, hashlib, re
import numpy as np
P=Path(__file__).parent
D='OCEANPHDTXSL'
GROUPS=['秩序与自由','探索与思考','连接与独立','表达与幽默','感受与节律','自主与复杂性']
MANUAL=['充电方式','适宜环境','常见故障','互动建议','维护方式']
# + / - indicate above / below neutral, not population-normalized traits.
# Secondary signals are soft distinctions between close narrative archetypes.
RULES=[
('C+ P+','H+'),('C+ O+','S+ L-'),('C+ X+','E+'),('C+ O+','P+ S-'),('C- O+','P+ S-'),('C+ H+','P+'),
('O+ E-','L-'),('O+ S+','L+'),('O+ P+','C-'),('O+ S+','L-'),('O+ L+','X+'),('O+ C-','S+ P-'),
('A+ T+','E-'),('T+ E-','A+'),('A+ E+','T+'),('E- T+','A- X-'),('A- E-','S+'),('A- T+','D-'),
('D+ E-','X-'),('H+ O+','P+'),('D+ H+','X-'),('H+ L+','P+'),('X+ E+','P+'),('H+ C-','D+'),
('L- E-','N+'),('N+ T+','A+'),('N+ S+','X-'),('N+ P+','L+'),('N- L-','E-'),('N+ C+','S+'),
('A- O+','P+'),('S+ X-','D+'),('O+ L+ C+','P+'),('S+ C+ E-','L-'),('P+ L-','C-'),('','')]
# Soft signs for positive-only creative signals are relative to synthetic-option mean, not low absolute traits.
def terms(s):return [{'dimension':x[0],'direction':1 if x[1]=='+' else -1} for x in s.split()]
def splitweights(s):return {k:float(v) for k,v in (x.split(':') for x in s.split(','))}
ql=(P/'questions_source.txt').read_text().strip().splitlines(); qs=[]
for i in range(0,len(ql),5):
 qid,kind,prompt=ql[i].split('|'); options=[]
 for j,l in enumerate(ql[i+1:i+5]):
  label,w,obs=l.split('|'); weights=splitweights(w)
  options.append({'index':j,'label':label,'weights':weights,'observation':obs,'nonzero_dimensions':[k for k,v in weights.items() if v!=0]})
 qs.append({'id':int(qid),'kind':kind,'prompt':prompt,'options':options})
assert len(qs)==24 and all(len(q['options'])==4 for q in qs)
weights=np.zeros((24,4,12)); counts=np.zeros_like(weights)
for q in qs:
 for o in q['options']:
  for k,v in o['weights'].items():weights[q['id']-1,o['index'],D.index(k)]=v;counts[q['id']-1,o['index'],D.index(k)]=1

def calc(arr):
 w=weights[np.arange(24),arr].sum(axis=1);c=counts[np.arange(24),arr].sum(axis=1)
 den=np.maximum(c,3);den[:,:5]=3
 return np.clip(.5+.5*w/den,0,1)
# Calibration is deterministic synthetic-choice sampling, not participant data or psychometrics.
rng=np.random.default_rng(20261206); cal=calc(rng.integers(0,4,(100000,24)));mu=cal.mean(0); sd=cal.std(0); sd=np.maximum(sd,.03)
# Use standardized synthetic-choice variation for soft ranking; hard polarity gates use the original neutral baseline.
# Secondary signals distinguish similar names without making additional claims mandatory.
def match(arr):
 z=np.clip((arr-mu)/sd,-3,3); n=len(arr); scores=np.full((n,35),-np.inf)
 for i,(p,s) in enumerate(RULES[:35]):
  a=terms(p); b=terms(s); inds=[D.index(t['dimension']) for t in a]; signs=np.array([t['direction'] for t in a]); dirz=z[:,inds]*signs
  raw=(arr[:,inds]-.5)*signs
  eligible=(raw>=.015).all(1)&(dirz>=-.40).all(1)&(dirz.max(1)>=.35)
  score=.75*dirz.mean(1)+.25*dirz.min(1)
  if b:score+=.26*np.mean([z[:,D.index(t['dimension'])]*t['direction'] for t in b],axis=0)
  score+=.06*(len(a)-2)
  scores[:,i]=np.where(eligible,score,-np.inf)
 best=scores.argmax(1); val=scores[np.arange(n),best];best=np.where(np.isfinite(val)&(val>=.32),best,35)
 return best,scores

lines=(P/'archetypes_source.txt').read_text().strip().splitlines(); arcs=[]; compounds=[]; situations=[]
for i in range(36):
 x=lines[i*8:(i+1)*8]; title,short,kw=x[0][1:].split('|'); group=GROUPS[i//6]; key=f'NR{i+1:02d}'
 primary,secondary=RULES[i]; rule={'primary':terms(primary),'secondary':terms(secondary),'fallback':i==35}
 co=[]
 for j in range(2):
  t,body=x[j+2].split('|'); cid=f'{key}-C{j+1}'; co.append(cid)
  compounds.append({'id':cid,'archetype_id':key,'title':t,'body':body,'required':rule['primary'],'fallback_only':i==35,'mode':'hypothesis','section':3})
 ctx=[]
 for j,l in enumerate(x[4].split('|')):
  t,body=l.split('~'); sid=f'{key}-S{j+1}';ctx.append(sid);situations.append({'id':sid,'archetype_id':key,'title':t,'body':body,'mode':'imagined_scenario','required':rule['primary'],'fallback_only':i==35,'section':4})
 st,sb=x[5].split('|'); manual=dict(zip(MANUAL,x[6].split('|'))); shares=x[7].split('|')
 arcs.append({'id':key,'group':group,'title':title,'short':short,'keywords':kw.split(','),'base':x[1],'compound_ids':co,'situation_ids':ctx,'shadow':{'title':st,'body':sb},'manual':manual,'share':shares,'match':rule,'legacy_title_index':{'有序的胡闹':0,'低功耗的好奇心':1,'友好的不明物体':2,'安静的宇宙事故':3,'非标准零件':4,'具有弹性的原则':5}.get(title)})
genes=[]
for l in (P/'genes_source.txt').read_text().strip().splitlines():
 k,n,w,e,lo,mid,hi,lim=l.split('|');genes.append({'id':k,'name':n,'weights':splitweights(w),'render_effect':e,'bands':{'low':lo,'middle':mid,'high':hi},'caveat':lim,'seed_influence':k=='Hue'})
assert len(genes)==18
# Fixed scene descriptors are literal render observations, not personality interpretations.
FAMILIES=[('圆与弧',['完整圆','拱形','圆顶方','单角圆化','缺角圆'],'由圆弧、弧面或局部圆形构成。'),('方与块',['正方形','圆角方','阶梯块','梯形','长方块'],'由可辨认的块状结构与边界构成。'),('尖与折',['三角','菱形','不规则星','沙漏','倾斜四边形'],'通过转折与角度形成清晰的轮廓变化。'),('软体',['不规则团块','波动团块','双峰软体','内收软方','偏心软体'],'以非规则曲线形成主体轮廓。'),('环与空洞',['圆环','方环','三角环','半圆环','椭圆环'],'保留内部或开放式空隙，使留白进入形态本身。'),('线与节奏',['双重波纹','平行条','折线','重复圆点','U形线'],'由线条、重复元素或节奏性结构组成。')]
layouts=[('中心凝聚','主体周围组织多个元素，形成中心关系。'),('自由散布','元素在不同位置形成相对自由的分布。'),('模块拼合','不同单元以模块化方式组织。'),('轨道环绕','元素沿环绕关系展开。'),('纵向生长','构成沿纵向方向展开。'),('边缘探出','主体靠近边缘，形成非中心构图。'),('重复阵列','通过多个位置的重复形成节奏。'),('不对称平衡','元素分布不完全对称，通过整体关系维持平衡。')]
colors=[('鲜活','以鲜明、活跃的色彩关系为设计方向。'),('糖果','以较轻盈的色彩组合为设计方向。'),('古怪','以不常见的色相组合和对比为设计方向。'),('自然','以相对柔和、自然的色相关系为设计方向。'),('冷静','以偏冷色相关系为设计方向。'),('克制','以相对低彩度的组合为设计方向。'),('深夜','使用偏深的背景，并以较亮的元素建立层次。'),('单色','使用不同明度的近单色组合。')]
# Extra reusable compound modules; rules are independent of archetype, and must satisfy all terms.
extra=[
('O+ C+','探索与整理','新发现可以成为调整现有方法的材料。你可能愿意先建立基本结构，再用实际经验不断修订它。'),
('O+ C-','先做后组织','你可能更愿意先获得真实体验，再根据已经发生的事情寻找合适结构。给必要事项留最小收尾规则即可。'),
('O+ E-','安静的开放','对内容的好奇与对持续社交的需求并不相同。可以在自己的节奏中接触世界，选择值得交流的发现。'),
('O+ E+','探索的公共入口','交流可以为探索提供新线索，你可能乐于将有趣的发现与他人交换，形成进一步尝试的机会。'),
('C+ P+','有结构的玩乐','你可能愿意先解决实际限制，再让趣味在允许的空间内生长。有趣的事情也可以认真完成。'),
('C+ H+','有边界的反常规','明确的结构为偏离预期提供背景。可撤销的小实验可以让反常规趣味获得实际入口。'),
('C+ N+','为变化建立框架','当日常变化引起关注时，确认可处理事项与必要步骤可能帮助你继续行动，不必要求每个结果都可控。'),
('C- L-','按需推进','你可能喜欢保留处理时机与个人节奏的灵活性；共同事务仍可通过少量明确节点维持可靠性。'),
('E- T+','选择性连接','你可以重视温和的回应，又不希望持续在线。互动的质量与持续时间并不完全等同。'),
('E+ T+','有回应的参与','共同体验可能提供直接的交流动力。你可以主动创造互动入口，同时给不同回应节奏留位置。'),
('A- O+','自主探索','你可能喜欢通过亲自尝试形成自己的方法。需要协作时，先明确共同要求，再保留独立判断的部分。'),
('A+ E+','通过互动推进','主动交流和共同任务参与相结合，可以帮助不同想法发生连接。注意邀请与同步不必覆盖每个细节。'),
('A+ E-','安静协作','愿意协作不等于需要持续交流。明确分工和少量同步可以让共同目标与个人节奏相容。'),
('A- T+','温和保留','友好的表达与保留独立判断可以同时存在。关键事项尽量把实际分歧说清楚。'),
('N+ T+','关注具体变化','你可能愿意留意关系中的变化，并试着理解对方实际需要。现有线索不足时，直接确认比继续推测更有效。'),
('N+ S+','理解尚未完成的体验','变化可能引出更多思考。记录目前已知的情况与尚不确定的部分，可以给解释保留修订空间。'),
('N- L-','变化中的缓冲','你可能更愿意等待必要信息，再逐步调整安排。对于有时间要求的事项，可以先建立清楚的回应节点。'),
('P+ L-','慢节奏的玩乐','有趣不必来自持续加速。少量没有产出目标的体验，可以在自己的节奏里完整展开。'),
('H+ D+','克制的反差','平静的形式与不合常规的内容可以互相衬托。在重要信息中区分实际意思和趣味部分。'),
('H+ X+','鲜明的荒诞','反常规设定与外显形式可以共同提供趣味材料。选择适合情境的表达强度，让不同对象都能理解。'),
('S+ X-','不必立刻呈现','你可以先在内部整理内容，再选取适合交流的部分。需要共同推进的事情可保留简洁的进度接口。'),
('S+ C+','建立可修订的结构','概念兴趣与组织倾向可以帮助你形成持续使用的理解方式，并通过新经验检查它是否仍然合适。'),
('O+ L+','探索带来行动','新的内容可能很快形成小规模的实际尝试。结束一段体验时留一点时间辨认真正想继续的部分。'),
('P+ H+','趣味的重组','你可能喜欢用不合常规的组合发展新玩法。尝试本身可以有价值，同时保留对实际限制的理解。'),
]
for j,(req,t,b) in enumerate(extra):compounds.append({'id':f'CX{j+1:02d}','archetype_id':None,'title':t,'body':b,'required':terms(req),'fallback_only':False,'mode':'hypothesis','section':3})
# Validate content and make a held-out synthetic sample for match coverage.
checks=[]
for a in arcs:
 assert 20<=len(a['short'])<=40,(a['title'],len(a['short']))
 assert 180<=len(a['base'])<=250
 assert 150<=len(a['shadow']['body'])<=200
 assert 3<=len(a['keywords'])<=5 and 2<=len(a['compound_ids'])<=3 and 4<=len(a['situation_ids'])<=6 and len(a['manual'])==5 and all(a['manual'].values()) and len(a['share'])==2
assert len(set(a['title'] for a in arcs))==36
rng=np.random.default_rng(20261207);test=calc(rng.integers(0,4,(100000,24)));ids,sc=match(test); count=np.bincount(ids,minlength=36)
print('distribution',[(a['title'],int(n)) for a,n in zip(arcs,count)])
print('coverage',int((count>0).sum()),'min',count.min(),'max',count.max())
lib={'version':'1.0.0-draft','source':{'bank':'conversation-v2','deployment_bundle':'QingForm/assets/index-B72-regi.js','repo':'Maihou/QingCrossing','legacy_code_versions':[1,2]},'dimensions':{'O':'开放性','C':'尽责性','E':'外向性','A':'合作倾向（低端解释为该题中的自主取向）','N':'情境情绪反应（非诊断）','P':'游戏性','H':'荒诞趣味','D':'冷幽默','T':'亲和感','X':'表现性','S':'概念/抽象倾向','L':'活跃节律'},'sections':[{'id':1,'title':'你的形状'},{'id':2,'title':'你为什么长成这样'},{'id':3,'title':'你的内部构造'},{'id':4,'title':'一个形状，许多种生活'},{'id':5,'title':'形状的另一面'},{'id':6,'title':'你的形状使用说明书'}],'archetypes':arcs,'compound_library':compounds,'situation_library':situations,'question_evidence':qs,'visual_genes':genes,'scene_observations':{'families':[{'id':i,'name':n,'prototypes':p,'description':b} for i,(n,p,b) in enumerate(FAMILIES)],'layouts':[{'id':i,'name':n,'description':b} for i,(n,b) in enumerate(layouts)],'palettes':[{'id':i,'name':n,'description':b} for i,(n,b) in enumerate(colors)]},'match_config':{'calibration':'100000 independent uniformly random option sequences; internal balancing only, not a population norm','calibration_seed':20261206,'dimension_order':list(D),'mean':dict(zip(D,mu.tolist())),'sd':dict(zip(D,sd.tolist())),'z_clip':3,'raw_min_margin':.015,'minimum_primary_z':-.4,'minimum_best_primary_z':.35,'minimum_score':.32,'mean_weight':.75,'min_weight':.25,'secondary_weight':.26,'third_primary_bonus':.06,'tie_break':'stable archetype array order','fallback':'NR36','gene_band_thresholds':[.42,.58]},'validation':{'holdout_count':100000,'holdout_seed':20261207,'coverage':int((count>0).sum()),'counts':{a['id']:int(n) for a,n in zip(arcs,count)},'notes':'Synthetic uniform choices are not real user behavior. Distribution is a smoke test, not validation of constructs or prevalence.'}}
(P/'form-reading.library.json').write_text(json.dumps(lib,ensure_ascii=False,indent=2)+'\n')
# Markdown catalog human-readable, including sources and match details.
md=['# QingForm · Form Reading 叙事内容库 V1.0','', '36种叙事原型；每种包含基础解读、两组复合解读、四个情境、另一面、五项使用说明与两条分享短句。候选名全部保留。所有文本用于非临床的趣味自我表达。', '', '## 原型目录']
for i,a in enumerate(arcs):
 if i%6==0:md+=['',f'### {a["group"]}']
 md+=['',f'#### {a["id"]} · {a["title"]}',a['short'],'',f'关键词：{" / ".join(a["keywords"])}','',a['base'],'','**内部构造**']
 for c in compounds[i*2:i*2+2]:md+=['',f'**{c["title"]}**：{c["body"]}']
 md+=['','**一个形状，许多种生活**','']+[f'- {s["title"]}：{s["body"]}' for s in situations[i*4:i*4+4]]
 md+=['',f'**另一面 · {a["shadow"]["title"]}**','',a['shadow']['body'],'','**形状使用说明书**','']+[f'- {k}：{v}' for k,v in a['manual'].items()]+['','分享：'+' / '.join(a['share']),'',f'匹配：{RULES[i][0] or "未形成符合规则的显著组合"}；次级区分：{RULES[i][1] or "无"}。','---']
md+=['','## 视觉基因解释库','']
for g in genes:
 md+=[f'### {g["name"]}（{g["id"]}）',f'映射：{g["weights"]}；视觉作用：{g["render_effect"]}。','']+[f'- {label}：{g["bands"][k]}' for k,label in [('low','低'),('middle','中'),('high','高')]]+['',f'边界：{g["caveat"]}','']
md+=['## 真实作答证据库','']
for q in qs:
 md+=[f'### Q{q["id"]:02d} · {q["prompt"]}','']+[f'- {o["label"]}（{", ".join(f"{k}:{v:g}" for k,v in o["weights"].items())}）：{o["observation"]}' for o in q['options']]+['']
md+=['## 独立复合解读库','']+[f'- **{c["title"]}**（'+ ' '.join(t['dimension']+('+' if t['direction']>0 else '-') for t in c['required'])+'）：'+c['body'] for c in compounds[72:]]
md+=['','## 实际视觉构成观察（只说明形态，不推断性格）','']
for key,label in [('families','形状家族'),('layouts','构成骨架'),('palettes','配色家族')]:
 md+=[f'### {label}','']+[f'- {x["name"]}：{x["description"]}'+(' 原型：'+'、'.join(x['prototypes'])+'。' if 'prototypes' in x else '') for x in lib['scene_observations'][key]]+['']
md+=['## 合成样本覆盖检查','','| 原型 | 次数 | 占比 |','|---|---:|---:|']+[f'| {a["title"]} | {n} | {n/1000:.2f}% |' for a,n in zip(arcs,count)]+['','仅用于检查原型可达性和分布，不能解释真实人群比例。']
(P/'内容库完整审阅稿.md').write_text('\n'.join(md)+'\n')
(P/'validation.json').write_text(json.dumps(lib['validation'],ensure_ascii=False,indent=2)+'\n')
