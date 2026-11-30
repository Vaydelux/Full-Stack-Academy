/** Fixed verified local learner inventory. No arbitrary manuscript-derived shell command. */
const bases=Object.freeze({
  "18.01": "examples/p5-learner-wave32",
  "18.02": "examples/p5-learner-wave32",
  "18.03": "examples/p5-learner-wave32",
  "18.04": "examples/p5-learner-wave32",
  "15.01": "examples/p5-learner-wave33",
  "15.02": "examples/p5-learner-wave33",
  "15.03": "examples/p5-learner-wave33",
  "15.04": "examples/p5-learner-wave33",
  "17.01": "examples/p5-learner-wave33",
  "17.02": "examples/p5-learner-wave33",
  "17.03": "examples/p5-learner-wave33",
  "16.01": "examples/p5-distributed-runtime/learner-wave34",
  "16.02": "examples/p5-distributed-runtime/learner-wave34",
  "16.03": "examples/p5-distributed-runtime/learner-wave34",
  "16.04": "examples/p5-distributed-runtime/learner-wave34",
  "19.01": "examples/p6-learner-wave35",
  "21.01": "examples/p6-learner-wave35",
  "21.02": "examples/p6-learner-wave35",
  "22.02": "examples/p6-learner-wave35"
});
const groupFor=track=>({15:'security',16:'redis',17:'realtime',18:'integrations',19:'p6-quality',21:'p6-operations',22:'p6-operations'}[track]);
export function learnerReading(id,group){
 if(typeof id!=='string'||!/^\d{2}\.\d{2}\.0[1-8]$/.test(id)||id==='15.02.04'||groupFor(id.slice(0,2))!==group)return null;
 const base=bases[id.slice(0,5)];if(!base)return null;
 const distributed=id.startsWith('16.'),dir=base+'/'+id;
 return {scope:'editable-local-learner-contract',starter:dir+'/starter.mjs',learnerCommand:distributed?'ACADEMY_LOCAL_DISTRIBUTED_LEARNER=YES bash scripts/run-p5-distributed-learner-local.sh '+id:'node --test '+dir+'/acceptance.test.mjs',learnerNote:distributed?'Edit the starter in this checkout. Requires Linux, local Docker, Node 24.11.1 and an explicitly disposable loopback Redis/PostgreSQL environment. The helper provisions and removes its own containers. Run only your own trusted code.':'Edit the starter in this checkout. Run Node 24.11.1 from the repository root with synthetic fixtures only. Run only your own trusted code.',note:'A local editable learner acceptance contract passed its broken-starter and reference-solution tests. This is not production or external-provider qualification. Independent human review, grading and publication approval remain required; no course credit.'};
}
