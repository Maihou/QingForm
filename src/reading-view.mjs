import { e, icon, img } from './ui.mjs';
import { geneGroups } from './reading-genes.mjs';
import { readingIllustrations } from './reading-art.mjs';

const chapterLinks=['形状速写','视觉构成','内部构造','生活联想','另一面','使用说明'];
const part=({id,title},content)=>`<section class="reading-chapter reading-chapter-${id}" aria-labelledby="reading-${id}"><h2 id="reading-${id}" tabindex="-1">${e(title)}</h2><div class="chapter-content">${content}</div></section>`;
const block=({title,body})=>`<article><h3>${e(title)}</h3><p>${e(body)}</p></article>`;
const illustrated=(art,copy)=>`<div class="reading-with-art">${art}<div class="reading-prose">${copy}</div></div>`;

function visualReading({visual,evidence,notice},illustration,masterArt) {
  const {facts,allGenes}=visual;
  const genes=new Map(allGenes.map(gene=>[gene.id,gene]));
  const paper=facts.find(fact=>fact.kind==='palette')?.colors[0];
  return `${facts.length?`<div class="reading-facts">
    ${facts.map(({kind,title,body,colors})=>`<article data-fact="${kind}">
      <div class="reading-fact-art"${kind==='layout'?` style="--art-paper:${e(paper)}"`:''}>${kind==='family'?illustration('outline'):kind==='layout'?masterArt:
        `<div class="reading-swatches" aria-hidden="true">${colors.map(color=>`<span style="--swatch:${e(color)}"></span>`).join('')}</div>`}</div>
      <p class="reading-label">${{family:'轮廓',layout:'构图',palette:'配色'}[kind]}</p>
      <h3>${e(title)}</h3><p>${e(body)}</p></article>`).join('')}
  </div>`:''}
  <details class="reading-genes"><summary>查看 ${allGenes.length} 项视觉基因${icon('down')}</summary>
    <div class="reading-gene-groups">${geneGroups.map(([group,ids])=>`<section><h3>${group}</h3><div class="reading-gene-list">
      ${ids.map(id=>{const {name,text}=genes.get(id);return `<article data-gene="${id}"><h4>${e(name)}</h4><p>${e(text)}</p></article>`;}).join('')}
    </div></section>`).join('')}</div>
  </details>
  ${evidence?.length?`<h3 class="reading-subheading">来自你的作答</h3><div class="evidence reading-grid">
    ${evidence.map(({questionId,prompt,answer,observation,relatedGenes})=>`<article>
      <p class="reading-label">第 ${questionId} 题</p><h4>${e(prompt)}</h4><p class="evidence-answer">你选择了「${e(answer)}」</p>
      <p>${e(observation)}</p>${relatedGenes.length?`<p class="reading-caption">参与转译为${e(relatedGenes.join('、'))}</p>`:''}</article>`).join('')}
  </div>`:''}
  ${notice?`<p class="reading-caption">${e(notice)}</p>`:''}`;
}

const visualOnlyNotice={
  'no-original-answers':'Form Code 恢复了这件作品的视觉身份。原始作答留在答题者的设备上。',
  'unsupported-bank':'这件作品来自早期题库，可以查看构成解读。',
  'unsupported-report':'这份档案的叙事版本暂不可读取，可以查看构成解读。'
};

export function readingView(reading,failed,identity,master) {
  if (!reading) return `<section class="form-reading" aria-label="形状解读报告" aria-busy="${!failed}"><p role="status">${failed?'暂时无法读取形状解读。刷新页面可重试。':'正在整理解读报告…'}</p></section>`;
  const {illustration,situation}=readingIllustrations(identity);
  const masterArt=img(master,'','loading="lazy" width="800" height="800"');
  if (reading.mode==='visual-only') return `<section class="form-reading form-reading-visual" aria-label="形状解读报告">
    <p class="reading-notice">${visualOnlyNotice[reading.reason]}</p>${part(reading.sections[0],visualReading(reading.sections[0],illustration,masterArt))}</section>`;
  const [intro,visual,structure,situations,shadow,manual]=reading.sections;
  return `<section class="form-reading" aria-label="形状解读报告">
    <div class="reading-layout">
      <nav class="reading-index" aria-label="报告目录"><p>报告目录</p><ol>${chapterLinks.map((label,index)=>`<li><button type="button" data-action="reading-jump" data-chapter="${index+1}">${label}</button></li>`).join('')}</ol></nav>
      <div class="reading-body">
        ${part(intro,illustrated(illustration('portrait'),`<p class="reading-lead">${e(intro.body)}</p>`))}
        ${part(visual,visualReading(visual,illustration,masterArt))}
        ${part(structure,illustrated(illustration('balance'),`<div class="reading-structure">${structure.modules.map(block).join('')}</div>`))}
        ${part(situations,`<p class="reading-caption">${e(situations.notice)}</p><div class="reading-grid reading-situations">${situations.situations.map(({id,title,body,mode})=>`<article data-mode="${mode}">${mode==='actual_answer'?'<p class="reading-label">本次作答</p>':situation(id)}<h3>${e(title)}</h3><p>${e(body)}</p></article>`).join('')}</div>`)}
        ${part(shadow,illustrated(illustration('pressure'),block({title:shadow.heading,body:shadow.body})))}
        ${part(manual,illustrated(illustration('rest'),`<dl class="reading-manual">${Object.entries(manual.items).map(([name,text])=>`<div><dt>${e(name)}</dt><dd>${e(text)}</dd></div>`).join('')}</dl>`))}
        <p class="reading-notice">${e(reading.notice)}</p>
      </div>
    </div>
  </section>`;
}
