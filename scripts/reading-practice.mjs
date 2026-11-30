import {learnerReading} from './learner-reading-wave35.mjs';
/** Fixed local command allowlist. Never derive shell commands from manuscript text. */
export function readingPractice(id,group){
 if(typeof id!=='string'||!/^\d{2}\.\d{2}\.\d{2}$/.test(id))return null;
 const [track,module,topic]=id.split('.').map(Number);
 if(topic<1||topic>8||module<1||module>5||id==='15.02.04')return null;
 if(group==='postgresql'&&(/^12\.04\.0[2346]$/.test(id)||/^12\.05\.0[34]$/.test(id)))return {scope:'editable-disposable-sql',command:'npm run publish:academy -- --project '+id.slice(0,5),learnerCommand:'ACADEMY_EXACT_LOCAL=YES bash scripts/qualify-persistence-exact.sh '+id+' --learner /absolute/path/to/your.sql',learnerNote:'Copy the starter SQL to an external file, repair it, and replace the example path. Linux, local Docker and PostgreSQL 17 client tools are required. Use your own trusted SQL only.',note:'Semantic acceptance with a fresh disposable database; not certified grading or publication approval.'};
 if(group==='p4'&&track===13&&module===2)return {scope:'editable-disposable-prisma',command:'node scripts/persistence-review-exercise.mjs --plan '+id,runCommand:'node scripts/persistence-review-exercise.mjs --run '+id,learnerCommand:'ACADEMY_PRISMA_LEARNER_LOCAL=YES bash scripts/qualify-prisma-topic-data.sh --learner '+id+' /absolute/path/to/your.ts',learnerNote:'Copy the solution-shaped starter to an external TypeScript file, preserve the documented function signature, repair it, and replace the example path. Linux, local Docker, Node 24.11.1 and pinned dependencies are required. This executes trusted code on your machine, not in a host sandbox.',note:'Real generated Prisma client and two-tenant test database; not certified grading or publication approval.'};
 if(track===12&&[4,5].includes(module)&&group==='postgresql'){
  if(module===5&&topic===2)return {scope:'isolated-hosted-operator-drill',command:'bash scripts/qualify-pg-replication.sh',note:'Physical replication drill requires an isolated Linux GitHub-hosted runner. Do not run against an existing database.'};
  return {scope:'operator-review',command:'npm run publish:academy -- --project '+id.slice(0,5),note:'Creates a review-only module projection. Follow the retained acceptance contract using disposable infrastructure; this is not a passing lab.'};
 }
 if([13,14].includes(track)&&module<=4&&group==='p4')return {scope:'source-bound-local-exercise',command:'node scripts/persistence-review-exercise.mjs --plan '+id,runCommand:'node scripts/persistence-review-exercise.mjs --run '+id,note:'Plan is read-only. Runtime execution is restricted to the isolated Linux GitHub-hosted runner and runs the entire mapped suite, not a certified learner lab.'};
 const moduleId=id.slice(0,5);
 const exact={
  "15.02":["security","examples/p7-runtime/topic-authorization.test.mjs"],
  "20.01":["p6-quality","examples/p6-runtime/topic-container.test.mjs"],
  "20.02":["p6-quality","examples/p6-runtime/topic-ci.test.mjs"],
  "20.04":["p6-quality","examples/p6-runtime/topic-linux.test.mjs"],
  "22.01":["p6-operations","examples/p6-runtime/topic-web-performance.test.mjs"],
  "22.03":["p6-operations","examples/p6-runtime/topic-scaling.test.mjs"],
  "23.01":["p6-operations","examples/p6-runtime/topic-architecture.test.mjs"],
  "23.02":["p6-operations","examples/p6-runtime/topic-modularity.test.mjs"],
  "23.04":["p6-operations","examples/p6-runtime/topic-distributed.test.mjs"],
  "26.04":["p7-enterprise","examples/p7-runtime/topic-admin.test.mjs"],
  "18.01":["integrations","examples/p6-runtime/topic-assets.test.mjs"],
  "18.02":["integrations","examples/p6-runtime/topic-email.test.mjs"],
  "18.04":["integrations","examples/p6-runtime/topic-webhooks.test.mjs"],
  "20.03":["p6-quality","examples/p6-runtime/topic-deployment.test.mjs"],
  "21.02":["p6-operations","examples/p6-runtime/topic-resilience.test.mjs"],
  "22.02":["p6-operations","examples/p6-runtime/topic-performance.test.mjs"],
  "15.01":["security","examples/p7-runtime/topic-security-foundations.test.mjs"],
  "15.03":["security","examples/p7-runtime/topic-api-security.test.mjs"],
  "15.04":["security","examples/p7-runtime/topic-security-operations.test.mjs"],
  "23.03":["p6-operations","examples/p6-runtime/topic-events.test.mjs"],
  "26.01":["p7-enterprise","examples/p7-runtime/topic-enterprise-identity.test.mjs"],
  '16.01':['redis','examples/p5-distributed-runtime/topic-cache.test.mjs'],
  '16.02':['redis','examples/p5-distributed-runtime/topic-redis-ops.test.mjs'],
  '16.04':['redis','examples/p5-distributed-runtime/topic-outbox.test.mjs'],
  '19.03':['p6-quality','examples/nestjs-vertical/tests/topic-api.test.mjs'],
  '26.02':['p7-enterprise','examples/p7-runtime/topic-billing.test.mjs'],
  '16.03':['redis','examples/p5-distributed-runtime/topic-queue.test.mjs'],
  '17.01':['realtime','examples/p6-runtime/topic-stream.test.mjs'],
  '21.01':['p6-operations','examples/p6-runtime/topic-observability.test.mjs'],
  '19.01':['p6-quality','examples/p6-runtime/topic-testing.test.mjs'],
  '24.02':['p7-platforms','examples/p7-runtime/topic-offline.test.mjs'],
  '17.02':['realtime','examples/p6-runtime/topic-notifications.test.mjs'],
  '17.03':['realtime','examples/p6-runtime/topic-collaboration.test.mjs'],
  '18.03':['integrations','examples/p6-runtime/topic-search.test.mjs'],
  '19.02':['p6-quality','examples/p6-runtime/topic-component-testing.test.mjs'],
  '19.04':['p6-quality','examples/p6-runtime/topic-load-testing.test.mjs'],
  '21.03':['p6-operations','examples/p6-runtime/topic-incident-ops.test.mjs'],
  '24.01':['p7-platforms','examples/p7-platforms/topic-capacitor.test.mjs'],
  '24.03':['p7-platforms','examples/p7-platforms/topic-tauri.test.mjs'],
  '24.04':['p7-platforms','examples/p7-platforms/topic-mobile-quality.test.mjs'],
  '25.01':['p7-platforms','examples/p7-platforms/topic-analytics.test.mjs'],
  '25.02':['p7-platforms','examples/p7-platforms/topic-ai-systems.test.mjs'],
  '25.03':['p7-platforms','examples/p7-platforms/topic-geo.test.mjs'],
  '25.04':['p7-platforms','examples/p7-platforms/topic-media.test.mjs'],
  '26.03':['p7-enterprise','examples/p7-runtime/topic-privacy.test.mjs'],
  '27.01':['p7-enterprise','examples/p7-runtime/topic-capstone-web.test.mjs'],
  '27.02':['p7-enterprise','examples/p7-runtime/topic-capstone-api.test.mjs'],
  '27.03':['p7-enterprise','examples/p7-runtime/topic-capstone-workspace.test.mjs'],
  '27.04':['p7-enterprise','examples/p7-runtime/topic-capstone-delivery.test.mjs'],
  '27.05':['p7-enterprise','examples/p7-runtime/topic-final-assessment.test.mjs'],
 }[moduleId];
 if(exact&&group===exact[0]){
  const command='node --test --test-name-pattern='+id.replaceAll('.','[.]')+' '+exact[1];
  const learner=learnerReading(id,group);if(learner)return {...learner,command:'node scripts/late-topic-exercises.mjs --plan '+id,runCommand:command};
  if(['16.01','16.02','16.03','16.04','19.02','19.03','20.01','22.01','24.04','27.01'].includes(moduleId))return {scope:'isolated-service-topic-exercise',command:'node scripts/late-topic-exercises.mjs --plan '+id,runCommand:command,note:'Topic-specific service test; only a dedicated disposable runner with the required pinned workspace and disposable services configured is supported. Partial evidence, not certification.'};
  return {scope:'topic-specific-exercise',command,note:'Topic-specific executable local test using synthetic data. Actual external runtime and independent review remain required; no course credit.'};
 }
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
