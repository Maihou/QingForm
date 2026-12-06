import library from './form-reading.library.json' with {type:'json'};
import { scene } from '../engine/render.mjs';
import { buildReport } from './form-reading-reference.mjs';

export function readForm(identity,record) {
  const source={identity,scene:scene(identity)};
  if (record?.narrativeVersion && record.narrativeVersion!==library.version) {
    return {...buildReport(library,source),reason:'unsupported-report'};
  }
  return buildReport(library,{...source,answers:record?.answers,bank:record?.bank??undefined,archetypeId:record?.narrativeId});
}
