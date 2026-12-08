import { placeLogo } from './brand.mjs';

export const meetingThemes=[
  ['paper','暖白','#f4eedf','#214236','#588674'],
  ['mint','薄荷','#dcefe4','#234b3c','#4c8272'],
  ['lilac','淡紫','#eee5f6','#3f3154','#876ead'],
  ['night','深绿','#233932','#fffdf5','#9ac4ac']
];
export const meetingTitleLimit=20;
const defaultTitle='两种不明物质成功会面';
const font="Arial, 'PingFang SC', 'Microsoft YaHei', sans-serif";

// Each template places the same two artworks in its own frame and reading order.
const templates=[
  {id:'orbit',name:'横幅',width:1200,height:840,shots:[[340,450,400,200,0],[860,518,400,200,0]],
    backdrop:({accent})=>`<path d="M78 657C248 677 381 376 575 386S936 341 1122 267" fill="none" stroke="${accent}" stroke-width="3" stroke-dasharray="5 10"/><path d="M600 447v28m-14-14h28" stroke="${accent}" stroke-width="3" stroke-linecap="round"/><circle cx="1078" cy="291" r="9" fill="${accent}"/>`},
  {id:'portrait',name:'竖幅',width:960,height:1200,shots:[[360,440,390,45,0],[600,905,390,45,0]],
    backdrop:({accent})=>`<path d="M713 322C873 449 685 585 502 631S218 735 240 914" fill="none" stroke="${accent}" stroke-width="3"/><circle cx="713" cy="322" r="7" fill="${accent}"/><circle cx="240" cy="914" r="7" fill="${accent}"/>`},
  {id:'contact',name:'留白',width:1200,height:840,shots:[[337,477,356,3,0],[863,477,356,3,0]],
    backdrop:({accent})=>`<path d="M600 253v477" stroke="${accent}" stroke-width="2" opacity=".5"/><path d="M140 271h394v414H140zM666 271h394v414H666z" fill="none" stroke="${accent}" stroke-width="2" opacity=".5"/>`},
  {id:'postcard',name:'拍立得',width:1200,height:840,shots:[[343,464,394,9,-7],[856,487,394,9,7]],
    backdrop:({accent})=>`<rect x="77" y="229" width="1046" height="536" rx="48" fill="${accent}" opacity=".16"/>`},
  {id:'strip',name:'胶片',width:900,height:1350,shots:[[450,456,377,8,0],[450,966,377,8,0]],
    backdrop:({bg,ink})=>`<rect x="186" y="228" width="528" height="1040" rx="22" fill="${ink}"/>${Array.from({length:16},(_,i)=>`<path d="M209 ${250+i*64}h22v26h-22zM669 ${250+i*64}h22v26h-22z" fill="${bg}" opacity=".85"/>`).join('')}`}
];
export const meetingLayouts=templates.map(({id,name,width,height})=>[id,name,width,height]);

function shot({bg,art,name},[x,y,size,r,angle],i,{ink,accent,paper,layout,showNames}) {
  const edge=size/2;
  const inset=layout==='orbit'?.88:.99;
  const artworkSize=size*inset, clip='qf-meet-'+i;
  const card=layout==='postcard'
    ? `<rect x="${-edge-19}" y="${-edge-19}" width="${size+38}" height="${size+91}" rx="14" fill="${paper}"/>`
    : '';
  const nameInk=layout==='strip'?paper:layout==='postcard'?'#214236':ink;
  return `<g transform="translate(${x} ${y}) rotate(${angle})">
    <defs><clipPath id="${clip}"><rect x="${-edge}" y="${-edge}" width="${size}" height="${size}" rx="${r}"/></clipPath></defs>
    ${card}
    <g clip-path="url(#${clip})"><rect x="${-edge}" y="${-edge}" width="${size}" height="${size}" fill="${bg}"/><g transform="translate(${-artworkSize/2} ${-artworkSize/2}) scale(${artworkSize/800})">${art}</g></g>
    <rect x="${-edge}" y="${-edge}" width="${size}" height="${size}" rx="${r}" fill="none" stroke="${accent}" stroke-opacity=".5" stroke-width="2"/>
    ${showNames?`<text x="0" y="${edge+42}" text-anchor="middle" font-size="25" font-weight="700" fill="${nameInk}">${name}</text>`:''}
  </g>`;
}

export function pairArtwork(subjects,{layout='orbit',theme='paper',title='',showNames=true}={}) {
  const template=templates.find(item=>item.id===layout);
  const colors=meetingThemes.find(([id])=>id===theme);
  if (!template||!colors) throw Error('未知合影版式或底色');
  const {width,height,shots,backdrop}=template;
  const [,,bg,ink,accent]=colors;
  const paper=layout==='strip'?bg:'#fffaf0';
  const heading=title.trim().slice(0,meetingTitleLimit).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'')||defaultTitle;
  const safeTitle=heading.replace(/[&<>]/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[char]);
  const titleSize=Math.min(61,Math.floor((width-144)/heading.length));
  const body=`<rect width="${width}" height="${height}" fill="${bg}"/>
    ${placeLogo(67,49,214,{light:theme==='night'})}
    <path d="M70 195H${width-70}" stroke="${accent}" stroke-width="2"/>
    ${backdrop({bg,ink,accent})}
    <g font-family="${font}"><text x="70" y="164" font-size="${titleSize}" font-weight="700" fill="${ink}">${safeTitle}</text>
    ${subjects.map((subject,i)=>shot(subject,shots[i],i,{ink,accent,paper,layout,showNames})).join('')}</g>`;
  return {width,height,body};
}
