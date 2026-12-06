import { encode, decode, score, questions, QUESTION_BANK, LEGACY_QUESTION_BANK } from '../engine/core.mjs';
import { restoreQuizJoke } from './quiz-joke.mjs';
import { readStored, writeStored } from './platform.mjs';

export const STORAGE_KEY='qingform.local.v1';
export let storageAvailable=true;

function read() {
  let raw;
  try { raw=readStored(STORAGE_KEY);storageAvailable=true; }
  catch { storageAvailable=false; return {}; }
  try { return JSON.parse(raw)||{}; }
  catch { return {}; }
}

function validDraft(data,bank) {
  if ((data?.bank??LEGACY_QUESTION_BANK)!==bank) return null;
  if (!Array.isArray(data?.answers)||data.answers.length!==questions.length) return null;
  if (data.answers.some(a=>a!==null&&(!Number.isInteger(a)||a<0||a>3))) return null;
  const firstGap=data.answers.indexOf(null);
  const max=firstGap<0?questions.length-1:firstGap;
  const joke=bank===QUESTION_BANK?restoreQuizJoke(data.joke):null;
  return {bank,answers:data.answers,index:Number.isInteger(data.index)?Math.max(0,Math.min(max,data.index)):0,...joke&&{joke}};
}

export function makeRecord(identity,answers=null,origin='shared') {
  return {code:encode(identity),answers:answers?.slice()??null,bank:answers?QUESTION_BANK:null,origin,created:Date.now()};
}

function validRecord(row) {
  try {
    const code=encode(decode(row?.code));
    const origin=row.origin==='local'?'local':'shared';
    let answers=null,bank=null;
    if (origin==='local'&&row.answers) {
      const savedBank=row.bank??LEGACY_QUESTION_BANK;
      try {score(row.answers,savedBank);answers=row.answers;bank=savedBank;}
      catch { /* A valid Form Code still restores the artwork. */ }
    }
    const reading=answers&&typeof row.narrativeVersion==='string'&&/^NR(0[1-9]|[12]\d|3[0-6])$/.test(row.narrativeId)
      ?{narrativeVersion:row.narrativeVersion,narrativeId:row.narrativeId}:{};
    return {code,origin,answers,bank,created:Number.isFinite(row.created)?row.created:0,...reading};
  } catch { return null; }
}

export function loadLocal() {
  const raw=read();
  const archive=Array.isArray(raw.archive)?raw.archive.map(validRecord).filter(Boolean):[];
  const active=archive.some(row=>row.code===raw.active)?raw.active:null;
  const legacyDraft=validDraft(raw.legacyDraft,LEGACY_QUESTION_BANK)??validDraft(raw.draft,LEGACY_QUESTION_BANK);
  return {archive,active,draft:validDraft(raw.draft,QUESTION_BANK),legacyDraft,motion:raw.motion!==false};
}

export function writeLocal(local) {
  try {
    writeStored(STORAGE_KEY,JSON.stringify(local));
    storageAvailable=true;
  } catch { storageAvailable=false; }
  return storageAvailable;
}

export function saveRecord(local,record,{activate=false}={}) {
  const index=local.archive.findIndex(row=>row.code===record.code);
  if (index<0) local.archive.unshift(record);
  else if (record.answers&&!local.archive[index].answers) local.archive[index]=record;
  if (activate) local.active=record.code;
  writeLocal(local);
}

export function restoreArchive(text) {
  if (text.length>12000) throw Error('档案太大，请选择 QingForm 导出的 JSON 文件');
  let value;
  try {value=JSON.parse(text);} catch {throw Error('无法读取这份 JSON 档案');}
  if (value?.type!=='QingForm Archive'||value?.version!==1) throw Error('无法识别这份 QingForm 档案');
  return decode(value.code);
}
