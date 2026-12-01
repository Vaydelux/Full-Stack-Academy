/** Fixed complete 399-topic learner command inventory. No manuscript-derived shell input. */
const bases=Object.freeze({
  "15.01": "examples/p5-learner-wave33",
  "15.02": "examples/p5-learner-wave33",
  "15.03": "examples/p5-learner-wave33",
  "15.04": "examples/p5-learner-wave33",
  "16.01": "examples/p5-distributed-runtime/learner-wave34",
  "16.02": "examples/p5-distributed-runtime/learner-wave34",
  "16.03": "examples/p5-distributed-runtime/learner-wave34",
  "16.04": "examples/p5-distributed-runtime/learner-wave34",
  "17.01": "examples/p5-learner-wave33",
  "17.02": "examples/p5-learner-wave33",
  "17.03": "examples/p5-learner-wave33",
  "18.01": "examples/p5-learner-wave32",
  "18.02": "examples/p5-learner-wave32",
  "18.03": "examples/p5-learner-wave32",
  "18.04": "examples/p5-learner-wave32",
  "19.01": "examples/p6-learner-wave35",
  "19.02": "examples/p6-learner-infra-wave38",
  "19.03": "examples/p6-learner-infra-wave38",
  "19.04": "examples/p6-learner-wave37",
  "20.01": "examples/p6-learner-infra-wave38",
  "20.02": "examples/p6-learner-wave37",
  "20.03": "examples/p6-learner-wave37",
  "20.04": "examples/p6-learner-wave37",
  "21.01": "examples/p6-learner-wave35",
  "21.02": "examples/p6-learner-wave35",
  "21.03": "examples/p6-learner-wave36",
  "22.01": "examples/p6-learner-infra-wave38",
  "22.02": "examples/p6-learner-wave35",
  "22.03": "examples/p6-learner-wave37",
  "23.01": "examples/p6-learner-wave36",
  "23.02": "examples/p6-learner-wave36",
  "23.03": "examples/p6-learner-wave36",
  "23.04": "examples/p6-learner-wave37",
  "24.01": "examples/p7-platform-learner-wave39",
  "24.02": "examples/p7-platform-learner-wave39",
  "24.03": "examples/p7-platform-learner-wave39",
  "24.04": "examples/p7-platform-learner-wave39",
  "25.01": "examples/p7-learner-wave39",
  "25.02": "examples/p7-learner-wave39",
  "25.03": "examples/p7-learner-wave39",
  "25.04": "examples/p7-learner-wave39",
  "26.01": "examples/p7-learner-wave39",
  "26.02": "examples/p7-learner-wave39",
  "26.03": "examples/p7-learner-wave39",
  "26.04": "examples/p7-learner-wave39",
  "27.01": "examples/p7-capstone-learner-wave40",
  "27.02": "examples/p7-capstone-learner-wave40",
  "27.03": "examples/p7-capstone-learner-wave40",
  "27.04": "examples/p7-capstone-learner-wave40",
  "27.05": "examples/p7-capstone-learner-wave40"
});
const groups=Object.freeze({15:'security',16:'redis',17:'realtime',18:'integrations',19:'p6-quality',20:'p6-quality',21:'p6-operations',22:'p6-operations',23:'p6-operations',24:'p7-platforms',25:'p7-platforms',26:'p7-enterprise',27:'p7-enterprise'});
const infra=Object.freeze({
 '19.02':'Requires the pinned React, jsdom and Testing Library dependencies and ACADEMY_TESTING_ROOT configured as in the Wave 38 isolated learner workflow.',
 '19.03':'Hosted disposable PostgreSQL/NestJS runtime only. The Wave 38 workflow provisions restricted loopback services and pinned dependencies. Never point this test at an existing database.',
 '20.01':'Hosted disposable Docker runner only. Use the isolated Wave 38 container setup and pinned image; never run against a shared Docker daemon.',
 '22.01':'Requires the pinned Playwright Chromium setup and ACADEMY_BROWSER_ROOT configured as in the Wave 38 workflow.',
 '24.04':'Browser checks require the isolated Wave 39 mobile Chromium runner and ACADEMY_BROWSER_ROOT. Real mobile devices remain unqualified.',
 '27.01':'Browser checks require the pinned Playwright Chromium setup and ACADEMY_BROWSER_ROOT configured as in the Wave 40 capstone workflow.'
});
export function learnerReading(id,group){
 if(typeof id!=='string'||!/^\d{2}\.\d{2}\.0[1-8]$/.test(id)||id==='15.02.04'||groups[id.slice(0,2)]!==group)return null;
 const moduleId=id.slice(0,5),base=bases[moduleId];if(!base)return null;
 const distributed=id.startsWith('16.'),dir=base+'/'+id,environment=distributed?'Edit the starter in this checkout. Requires Linux, local Docker, Node 24.11.1 and an explicitly disposable loopback Redis/PostgreSQL environment. The helper provisions and removes its own containers. Run only your own trusted code.':infra[moduleId]?'Edit the starter in the qualification checkout. '+infra[moduleId]+' Run only your own trusted code in that provisioned environment. See the matching learner README and CI workflow on qualification/wave27-parallel-acceptance.':'Edit the starter in this checkout. Run Node 24.11.1 from the repository root with synthetic fixtures only. Run only your own trusted code.';
 return {scope:'editable-local-learner-contract',starter:dir+'/starter.mjs',learnerCommand:distributed?'ACADEMY_LOCAL_DISTRIBUTED_LEARNER=YES bash scripts/run-p5-distributed-learner-local.sh '+id:'node --test '+dir+'/acceptance.test.mjs',learnerNote:environment,note:'A local editable learner acceptance contract passed its broken-starter and reference-solution tests. This is not production or external-provider qualification. Independent human review, grading and publication approval remain required; no course credit.'};
}
