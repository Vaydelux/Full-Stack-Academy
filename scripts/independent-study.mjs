/** Browser-only independent study, deliberately separate from published lesson completion. */
export const STUDY_KEY='academy.independent-study.v1';
const ID=/^\d{2}\.\d{2}\.\d{2}$/;
export function parseStudy(raw){if(raw==='')return [];if(typeof raw!=='string'||raw.length>30000)return null;try{const x=JSON.parse(raw);if(!Array.isArray(x)||x.length>889||x.some(id=>typeof id!=='string'||!ID.test(id)))return null;return [...new Set(x)].sort();}catch{return null;}}
export function changeStudy(raw,id,studied){const ids=parseStudy(raw);if(!ids||typeof id!=='string'||!ID.test(id)||typeof studied!=='boolean')return null;const next=new Set(ids);if(studied)next.add(id);else next.delete(id);if(next.size>889)return null;return JSON.stringify([...next].sort());}
export function studySummary(catalog,ids){const selected=new Set(ids??[]),unique=[...new Map(catalog.map(x=>[x.id,x])).values()];return {total:unique.length,studied:unique.filter(x=>selected.has(x.id)).length,next:unique.find(x=>!selected.has(x.id))??null};}
