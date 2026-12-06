
import { drawQ } from '../engine/brand.mjs';

const ink='#263833', paper='#fff9e9', violet='#9581ce', mint='#51bca4', orange='#f2a64b', pink='#e994b5';
const palettes=[
  ['#e7eee6',orange,violet], ['#f3e8ca',orange,mint],
  ['#e4eaf3',violet,pink], ['#eee7f3',mint,orange]
];

// Each prop is drawn in the same local coordinate system as the prototype's geometric pieces.
const props=[
  ['场记板',`<rect x="8" y="25" width="106" height="72" rx="9" fill="${violet}"/><path d="M11 25 112 8l-3-17L8 8z" fill="${ink}"/><path d="m28 4 11 13m17-18 11 13m17-18 11 13M30 61h61m-61 15h35" stroke="${paper}" stroke-width="5"/>`],
  ['猫',`<path d="M14 41 11 5l26 19q24-9 49 1l24-20-2 38c20 45-26 59-51 57C22 98 1 75 14 41Z" fill="${orange}"/><circle cx="40" cy="55" r="13" fill="${paper}"/><circle cx="79" cy="55" r="13" fill="${paper}"/><circle cx="43" cy="57" r="5" fill="${ink}"/><circle cx="82" cy="57" r="5" fill="${ink}"/><path d="m54 71 6 5 6-5" stroke="${ink}" stroke-width="4"/>`],
  ['冷笑话气泡',`<path d="M13 18h90q12 0 12 12v42q0 12-12 12H55L32 101V84H13Q1 84 1 72V30q0-12 12-12Z" fill="${violet}"/><path d="M22 50h12m14 0h12m14 0h12" stroke="${paper}" stroke-width="7" stroke-linecap="round"/>`],
  ['开放世界地图',`<path d="M4 24 35 9l31 12 46-15v75l-46 16-31-12L4 100Z" fill="${mint}"/><path d="M35 10v74m31-62v74M16 68q19-35 42-21t37-22" fill="none" stroke="${ink}" stroke-width="3" stroke-dasharray="5 5"/><circle cx="94" cy="25" r="8" fill="${orange}"/>`],
  ['机器人',`<rect x="10" y="20" width="96" height="74" rx="18" fill="${violet}"/><path d="M58 20V0M8 53H0m108 0h11" stroke="${ink}" stroke-width="5"/><circle cx="58" cy="1" r="7" fill="${orange}"/><circle cx="36" cy="50" r="13" fill="${paper}"/><circle cx="80" cy="50" r="13" fill="${paper}"/><path d="M43 74h31" stroke="${ink}" stroke-width="5"/>`],
  ['群聊',`<rect x="7" y="21" width="90" height="66" rx="14" fill="${mint}"/><path d="m18 81 6 18 22-18" fill="${mint}"/><circle cx="95" cy="25" r="22" fill="${pink}"/><path d="M79 25h30m-22-9v18m14-18v18M24 57h20m11 0h22" stroke="${paper}" stroke-width="4" stroke-linecap="round"/>`],
  ['未知应用',`<rect x="29" y="1" width="62" height="107" rx="11" fill="${ink}"/><rect x="35" y="12" width="50" height="76" rx="5" fill="${paper}"/><rect x="43" y="27" width="34" height="32" rx="8" fill="${violet}"/><path d="M54 37q8-7 12 0 0 4-6 7v4m0 4v1" stroke="${paper}" stroke-width="3"/>`],
  ['生活奖金',`<path d="M5 35 66 7l50 28v52H5Z" fill="${orange}"/><path d="M5 36 60 69 116 36M5 87l40-29m71 29L76 59" stroke="${ink}" stroke-opacity=".4" stroke-width="2"/><circle cx="62" cy="31" r="18" fill="${paper}"/><path d="M62 21v19m-9-9h18" stroke="${mint}" stroke-width="4"/>`],
  ['倒计时',`<circle cx="58" cy="54" r="43" fill="${orange}"/><circle cx="58" cy="54" r="34" fill="${paper}"/><path d="M58 28v27l17 12M48 4h20m-10 1v8" stroke="${ink}" stroke-width="5" stroke-linecap="round"/><circle cx="58" cy="54" r="4" fill="${pink}"/>`],
  ['无用超能力',`<path d="m12 89 67-67 12 12-66 68Z" fill="${violet}"/><path d="m66 34 13-12 12 12-12 12z" fill="${paper}"/><path d="M91 0q3 18 22 21-19 3-22 21-3-18-22-21 19-3 22-21ZM33 25q2 10 13 12-11 2-13 12-2-10-13-12 11-2 13-12Z" fill="${orange}"/>`],
  ['取消约定',`<rect x="11" y="15" width="98" height="82" rx="10" fill="${paper}"/><path d="M11 29q0-14 13-14h72q13 0 13 14v12H11Z" fill="${violet}"/><path d="M32 9v16m57-16v16M42 53l34 30m0-30L42 83" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>`],
  ['小众作品爆火',`<rect x="14" y="10" width="73" height="90" rx="8" fill="${violet}"/><path d="m24 83 18-20 13 11 20-30" stroke="${paper}" stroke-width="5"/><path d="M83 98c-13-3-19-15-12-28 5-9 17-16 15-33 24 14 34 34 23 51-5 8-13 11-26 10Z" fill="${orange}"/><path d="M85 95c-6-6 2-16 9-23 8 10 7 21-9 23Z" fill="${paper}"/>`],
  ['系统状态',`<rect x="4" y="16" width="112" height="74" rx="12" fill="${ink}"/><path d="M22 40 34 52 22 65m24-3h22" stroke="${paper}" stroke-width="5" stroke-linecap="round"/><circle cx="94" cy="31" r="7" fill="${mint}"/>`],
  ['在吗',`<path d="M14 20h89q12 0 12 14v34q0 14-12 14H36L18 99l3-17h-7Q2 82 2 68V34Q2 20 14 20Z" fill="${mint}"/><path d="M47 41c3-10 22-10 24 0 2 9-9 9-11 17m0 8v2" stroke="${paper}" stroke-width="6" stroke-linecap="round"/>`],
  ['带裂纹的零件',`<path d="M15 17h92v80H15Z" fill="${violet}" transform="rotate(-7 61 57)"/><path d="m69 12-11 23 10 7-17 17 10 8-9 30" stroke="${paper}" stroke-width="5" stroke-linecap="round"/><path d="M80 60h21m-10-10v20" stroke="${orange}" stroke-width="5"/>`],
  ['奇怪小店',`<rect x="18" y="37" width="85" height="61" rx="4" fill="${paper}"/><path d="m7 39 12-26h82l13 26q-12 19-25 0-10 19-24 0-12 19-25 0-16 19-33 0Z" fill="${orange}"/><rect x="34" y="60" width="20" height="39" rx="4" fill="${violet}"/><path d="M66 61h23v20H66Z" fill="${mint}"/>`],
  ['合作游戏',`<path d="M31 33h60q12 0 16 15l9 33q4 19-12 19c-7 0-19-12-24-19H42c-5 7-17 19-25 19-14 0-17-10-13-23l8-29q4-15 19-15Z" fill="${violet}"/><path d="M23 58h26m-13-13v26" stroke="${paper}" stroke-width="5" stroke-linecap="round"/><circle cx="84" cy="51" r="6" fill="${orange}"/><circle cx="96" cy="65" r="6" fill="${pink}"/>`],
  ['迟到外卖',`<path d="M19 32h81l10 68H8Z" fill="${orange}"/><path d="M42 38V22a17 17 0 0 1 34 0v16" stroke="${ink}" stroke-width="5"/><circle cx="82" cy="76" r="22" fill="${paper}"/><path d="M82 61v15l9 6" stroke="${ink}" stroke-width="3"/>`],
  ['表情包机器',`<rect x="5" y="21" width="107" height="75" rx="11" fill="${mint}"/><rect x="15" y="33" width="64" height="46" rx="7" fill="${paper}"/><circle cx="35" cy="52" r="5" fill="${ink}"/><circle cx="58" cy="52" r="5" fill="${ink}"/><path d="M33 63q13 14 27 0" stroke="${ink}" stroke-width="3"/><circle cx="96" cy="46" r="7" fill="${pink}"/><circle cx="96" cy="67" r="7" fill="${orange}"/>`],
  ['跳过键',`<rect x="3" y="18" width="112" height="75" rx="30" fill="${ink}"/><path d="M29 39 60 56 29 73Zm31 0 31 17-31 17Z" fill="${paper}"/><path d="M94 40v32" stroke="${orange}" stroke-width="5"/>`],
  ['无说明书的拼装',`<path d="M10 28h57v58H10Z" fill="${violet}" transform="rotate(-13 38 57)"/><path d="m83 11 33 56H50Z" fill="${orange}"/><circle cx="80" cy="74" r="25" fill="${mint}"/><path d="M5 91h24m-12-12v24" stroke="${ink}" stroke-width="3"/>`],
  ['新节日',`<path d="m34 10 49 63L9 100Z" fill="${pink}"/><path d="m24 52 31 35m-38-12 18 18" stroke="${paper}" stroke-width="4"/><path d="M79 1 78 19m24-8L89 25m24 13-18 3" stroke="${violet}" stroke-width="5" stroke-linecap="round"/><circle cx="58" cy="9" r="7" fill="${orange}"/>`],
  ['互联网表情包',`<path d="M6 21q0-10 10-10h87q10 0 10 10v71q0 9-9 9H17q-11 0-11-11Z" fill="${violet}"/><circle cx="60" cy="51" r="32" fill="${paper}"/><circle cx="49" cy="45" r="5" fill="${ink}"/><circle cx="71" cy="45" r="5" fill="${ink}"/><path d="M49 62h22M24 89h71" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`],
  ['留下一个动作',`<circle cx="55" cy="51" r="34" fill="${mint}"/><path d="M18 67a48 48 0 1 1 89-7m-10-9 9 10 6-11" stroke="${ink}" stroke-width="3" stroke-linecap="round"/><path d="M53 31v38m-18-19h36" stroke="${paper}" stroke-width="5" stroke-linecap="round"/>`]
];

export function questionArt(index) {
  const [title,shape]=props[index];
  const [bg,one,two]=palettes[index%palettes.length];
  const tilt=[-9,12,-4,7][index%4];
  const side=index%2===0;
  return `<svg viewBox="0 0 340 320" role="img" aria-label="${title}" style="background:${bg}" xmlns="http://www.w3.org/2000/svg">
    <rect width="340" height="320" fill="${bg}"/>
    <g fill="none" stroke="${ink}" opacity=".19"><circle cx="170" cy="160" r="116"/><circle cx="170" cy="160" r="87"/><path d="M26 160h288M170 24v272"/></g>
    <circle cx="${side?64:279}" cy="76" r="20" fill="${one}"/>
    <rect x="${side?237:52}" y="224" width="35" height="35" rx="6" transform="rotate(${tilt} ${side?256:71} 243)" fill="${two}"/>
    <g transform="translate(${side?119:216} 172) rotate(${tilt}) scale(1.24)">${drawQ({gaze:side?8:-8,expression:['smile','o','line','smile'][index%4]})}</g>
    <g transform="translate(${side?164:57} ${index%3===0?78:84})" fill="none">${shape}</g>
    <circle cx="${side?263:82}" cy="219" r="6" fill="${ink}"/>
  </svg>`;
}
