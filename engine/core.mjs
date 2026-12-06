import {questions,QUESTION_BANK} from './questions.mjs';
import {questions as legacyQuestions} from './questions-legacy.mjs';
export {questions,QUESTION_BANK};
export const LEGACY_QUESTION_BANK='handoff-v3-reweighted';
export function questionsForBank(bank=QUESTION_BANK){
 if(bank===QUESTION_BANK)return questions;
 if(bank===LEGACY_QUESTION_BANK)return legacyQuestions;
 throw Error('不支持的题库版本');
}
export const VERSION=1;
export const CURRENT_VERSION=2;
export const GENES=['Geometry','Softness','Mutation','Diversity','Anthropomorphism','Playfulness','Expressiveness','Hue','Chroma','Lightness','Contrast','Density','Order','Expansion','Connection','Rhythm','Motion','Signature'];
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export function score(answers,bank=QUESTION_BANK){
 const questionSet=questionsForBank(bank);
 if(!Array.isArray(answers)||answers.length!==questionSet.length||Array.from(answers).some(a=>!Number.isInteger(a)||a<0||a>3))throw Error('需要完整的24个有效答案');
 const sum={},count={}, evidence={};
 for(const [i,q] of questionSet.entries()){const a=q.options[answers[i]];for(const [k,v] of Object.entries({...a.traits,...a.creative})){sum[k]=(sum[k]??0)+v;count[k]=(count[k]??0)+1;(evidence[k]??=[]).push(q.id);}}
 const traits={},creative={};
 for(const k of 'OCEAN')traits[k]=clamp(.5+.5*(sum[k]??0)/3);
 for(const k of 'PHDTXSL')creative[k]=clamp(.5+.5*(sum[k]??0)/Math.max(3,count[k]??0));
 return {traits,creative,evidence};
}
// All coefficients are artistic decisions, not psychological correlations. Center every axis at neutral.
export const mapping={Geometry:{C:.45,S:.25,H:-.15},Softness:{T:.5,A:.2,D:-.2},Mutation:{O:.55,H:.35,C:-.15},Diversity:{O:.6,P:.25},Anthropomorphism:{S:-.9,T:.55,X:.65,H:.3},Playfulness:{P:.9,H:.5,D:.15},Expressiveness:{X:.8,H:.4,P:.25,D:-.4},Hue:{O:.14,T:.2,D:-.18,H:.3,S:-.2},Chroma:{P:.65,H:.45,D:-.55,T:.1},Lightness:{T:.45,D:-.25,S:-.15},Contrast:{H:.35,D:.25,X:.25,T:-.2},Density:{O:.35,C:.2,P:.2},Order:{C:.75,H:-.25},Expansion:{E:.6,X:.25,S:-.15},Connection:{A:.7,T:.2},Rhythm:{N:.35,O:.2,C:.25,L:.2},Motion:{L:.7,P:.35,E:.15,N:.1},Signature:{P:.35,H:.35,S:-.35,T:.15}};
export const titles=[['有序的胡闹','规则里也能夹带一些意外。'],['低功耗的好奇心','对未知保留兴趣，也给自己留下空间。'],['友好的不明物体','形状之间留有连接，也各自完整。'],['安静的宇宙事故','看似平静的构成中藏着变化。'],['非标准零件','不一定按照说明书运行。'],['具有弹性的原则','有自己的结构，也保留变化的余地。']];
export function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}
export function createIdentity(answers,seed,version=VERSION){if(![VERSION,CURRENT_VERSION].includes(version))throw Error("不支持的形状代码版本");if(seed===undefined)seed=(typeof globalThis==='undefined'?self.crypto:globalThis.crypto).getRandomValues(new Uint32Array(1))[0];if(!Number.isInteger(seed)||seed<0||seed>4294967295)throw Error('seed');const s=score(answers),a={...s.traits,...s.creative},r=rng(seed);const genes=GENES.map(k=>Math.round(255*clamp(.5+Object.entries(mapping[k]).reduce((t,[axis,w])=>t+w*(a[axis]-.5),0)+(k==='Hue'?(r()-.5)*.5:0))));const {O,C,E,A}=s.traits,{P,H,D}=s.creative;const ranks=[C+P,O+1-E,A+s.creative.T,D+1-E,H+O,C+O];const title=ranks.indexOf(Math.max(...ranks));return {identity:{version,seed,genes,title},score:s};}
export function validateIdentity(id){if(!id||![VERSION,CURRENT_VERSION].includes(id.version)||!Number.isInteger(id.seed)||id.seed<0||id.seed>4294967295||!Array.isArray(id.genes)||id.genes.length!==18||Array.from(id.genes).some(x=>!Number.isInteger(x)||x<0||x>255)||!Number.isInteger(id.title)||id.title<0||id.title>=titles.length)throw Error('无效形状数据或不支持的版本');return id;}
const alphabet='0123456789ABCDEFGHJKMNPQRSTVWXYZ';
function base32(b){let n=0,bits=0,s='';for(const x of b){n=(n<<8)|x;bits+=8;while(bits>=5){bits-=5;s+=alphabet[(n>>>bits)&31];}}if(bits)s+=alphabet[(n<<(5-bits))&31];return s;}
function unbase(s){let n=0,bits=0,b=[];for(const x of s){const v=alphabet.indexOf(x);if(v<0)throw Error('无效字符');n=(n<<5)|v;bits+=5;if(bits>=8){bits-=8;b.push((n>>>bits)&255);}}if(bits&&(n&((1<<bits)-1)))throw Error('无效填充');return Uint8Array.from(b);}
function crc(b){let c=0xffff;for(const x of b){c^=x<<8;for(let i=0;i<8;i++)c=((c<<1)^((c&0x8000)?0x1021:0))&65535;}return c;}
export function encode(id){validateIdentity(id);const b=new Uint8Array(26),v=new DataView(b.buffer);b[0]=id.version;v.setUint32(1,id.seed);b.set(id.genes,5);b[23]=id.title;v.setUint16(24,crc(b.subarray(0,24)));return 'QF'+id.version+'-'+base32(b).match(/.{1,5}/g).join('-');}
export function decode(code){if(typeof code!=='string'||code.length>256)throw Error('代码长度错误');let s=code.trim().toUpperCase();if(!/^QF[12]-/.test(s))throw Error('不支持的形状代码版本');const version=Number(s[2]);s=s.slice(4).replace(/[-\s]/g,'');if(s.length!==42)throw Error('代码长度错误');const b=unbase(s),v=new DataView(b.buffer);if(b.length!==26||v.getUint16(24)!==crc(b.subarray(0,24)))throw Error('校验失败，请检查复制内容');if(b[0]!==version)throw Error('代码版本与内容不一致');return validateIdentity({version:b[0],seed:v.getUint32(1),genes:Array.from(b.slice(5,23)),title:b[23]});}
export function explain(result){const {traits}=result.score;const labels={O:'探索新事物',C:'组织日常事务',E:'主动参与交流',A:'关注合作关系',N:'留意日常变化'};return Object.entries(traits).map(([k,v])=>({axis:k,description:`关于${labels[k]}的回答${v>.65?'较多选择该倾向':v<.35?'较少选择该倾向':'呈现混合倾向'}`,questions:result.score.evidence[k]}));}
