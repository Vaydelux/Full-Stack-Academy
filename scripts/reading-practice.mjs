/** Fixed local command allowlist. Never derive shell commands from manuscript text. */
export function readingPractice(id,group){
 if(typeof id!=='string'||!/^\d{2}\.\d{2}\.\d{2}$/.test(id))return null;
 const [track,module,topic]=id.split('.').map(Number);
 if(topic<1||topic>8||module<1||module>5)return null;
 if(track===12&&[4,5].includes(module)&&group==='postgresql'){
  if(module===5&&topic===2)return {scope:'isolated-hosted-operator-drill',command:'bash scripts/qualify-pg-replication.sh',note:'Physical replication drill requires an isolated Linux GitHub-hosted runner. Do not run against an existing database.'};
  return {scope:'operator-review',command:'npm run publish:academy -- --project '+id.slice(0,5),note:'Creates a review-only module projection. Follow the retained acceptance contract using disposable infrastructure; this is not a passing lab.'};
 }
 if([13,14].includes(track)&&module<=4&&group==='p4')return {scope:'source-bound-local-exercise',command:'node scripts/persistence-review-exercise.mjs --plan '+id,runCommand:'node scripts/persistence-review-exercise.mjs --run '+id,note:'Plan is read-only. Runtime execution is restricted to the isolated Linux GitHub-hosted runner and runs the entire mapped suite, not a certified learner lab.'};
 const entry={
  15:['security','test:p5-curriculum-source',4],
  16:['redis','test:p5-cache-jobs',4],
  17:['realtime','test:p5-realtime-labs',3],
  18:['integrations','test:p5-integrations-labs',4],
  19:['p6-quality','test:p6-quality-source',4],
  20:['p6-quality','test:p6-quality-source',4],
  21:['p6-operations','test:p6-operations-source',3],
  22:['p6-operations','test:p6-operations-source',3],
  23:['p6-operations','test:p6-operations-source',4],
  24:['p7-platforms','test:p7-source',4],
  25:['p7-platforms','test:p7-source',4],
  26:['p7-enterprise','test:p7-source',4],
  27:['p7-enterprise','test:p7-source',5]
 }[track];
 if(!entry||group!==entry[0]||module>entry[2]||id==='15.02.04')return null;
 return {scope:'related-family-teaching-suite',command:'npm run '+entry[1],note:'Related source/model tests for this teaching family. A passing suite does not demonstrate this specific topic or qualify an external runtime.'};
}
