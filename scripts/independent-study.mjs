/** Browser-only independent study, deliberately separate from published lesson completion. */
export const STUDY_KEY='academy.independent-study.v1';
const ID=/^\d{2}\.\d{2}\.\d{2}$/;
export function parseStudy(raw){if(raw==='')return [];if(typeof raw!=='string'||raw.length>30000)return null;try{const x=JSON.parse(raw);if(!Array.isArray(x)||x.length>889||x.some(id=>typeof id!=='string'||!ID.test(id)))return null;return [...new Set(x)].sort();}catch{return null;}}
export function changeStudy(raw,id,studied){const ids=parseStudy(raw);if(!ids||typeof id!=='string'||!ID.test(id)||typeof studied!=='boolean')return null;const next=new Set(ids);if(studied)next.add(id);else next.delete(id);if(next.size>889)return null;return JSON.stringify([...next].sort());}
export function studySummary(catalog,ids){const selected=new Set(ids??[]),unique=[...new Map(catalog.map(x=>[x.id,x])).values()];return {total:unique.length,studied:unique.filter(x=>selected.has(x.id)).length,next:unique.find(x=>!selected.has(x.id))??null};}

/** Portable backup of personal reading marks; never grants guided completion. */
export function exportStudyBackup(raw,catalog){
 const ids=parseStudy(raw);if(ids===null)return null;
 const known=new Set(catalog.map(x=>x.id));
 return JSON.stringify({kind:'academy-independent-study',version:1,ids:ids.filter(id=>known.has(id))},null,2);
}
export function mergeStudyBackup(raw,backup,catalog){
 const current=parseStudy(raw);
 if(current===null||typeof backup!=='string'||backup.length>30000)return null;
 try{
  const data=JSON.parse(backup);
  if(!data||data.kind!=='academy-independent-study'||data.version!==1||!Array.isArray(data.ids))return null;
  const incoming=parseStudy(JSON.stringify(data.ids));
  const known=new Set(catalog.map(x=>x.id));
  if(incoming===null||incoming.some(id=>!known.has(id)))return null;
  const merged=[...new Set([...current,...incoming])].sort();
  return merged.length>889?null:JSON.stringify(merged);
 }catch{return null;}
}
