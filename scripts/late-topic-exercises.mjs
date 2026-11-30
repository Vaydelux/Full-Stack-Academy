import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {resolve,relative} from 'node:path';
import {fileURLToPath} from 'node:url';
import {FAMILIES,manuscriptPath,checkManuscript} from './late-phase-plan.mjs';
const root=new URL('../',import.meta.url);
const catalog=JSON.parse(readFileSync(new URL('data/curriculum.json',root),'utf8'));
const files=Object.freeze({'16.01':'examples/p5-distributed-runtime/topic-cache.test.mjs','19.01':'examples/p6-runtime/topic-testing.test.mjs','24.02':'examples/p7-runtime/topic-offline.test.mjs','16.03':'examples/p5-distributed-runtime/topic-queue.test.mjs','17.01':'examples/p6-runtime/topic-stream.test.mjs','21.01':'examples/p6-runtime/topic-observability.test.mjs',"16.02":"examples/p5-distributed-runtime/topic-redis-ops.test.mjs","16.04":"examples/p5-distributed-runtime/topic-outbox.test.mjs","19.03":"examples/nestjs-vertical/tests/topic-api.test.mjs","26.02":"examples/p7-runtime/topic-billing.test.mjs","15.01":"examples/p7-runtime/topic-security-foundations.test.mjs","15.03":"examples/p7-runtime/topic-api-security.test.mjs","15.04":"examples/p7-runtime/topic-security-operations.test.mjs","23.03":"examples/p6-runtime/topic-events.test.mjs","26.01":"examples/p7-runtime/topic-enterprise-identity.test.mjs","18.01":"examples/p6-runtime/topic-assets.test.mjs","18.02":"examples/p6-runtime/topic-email.test.mjs","18.04":"examples/p6-runtime/topic-webhooks.test.mjs","20.03":"examples/p6-runtime/topic-deployment.test.mjs","21.02":"examples/p6-runtime/topic-resilience.test.mjs","22.02":"examples/p6-runtime/topic-performance.test.mjs","15.02":"examples/p7-runtime/topic-authorization.test.mjs","20.01":"examples/p6-runtime/topic-container.test.mjs","20.02":"examples/p6-runtime/topic-ci.test.mjs","20.04":"examples/p6-runtime/topic-linux.test.mjs","22.01":"examples/p6-runtime/topic-web-performance.test.mjs","22.03":"examples/p6-runtime/topic-scaling.test.mjs","23.01":"examples/p6-runtime/topic-architecture.test.mjs","23.02":"examples/p6-runtime/topic-modularity.test.mjs","23.04":"examples/p6-runtime/topic-distributed.test.mjs","26.04":"examples/p7-runtime/topic-admin.test.mjs","17.02":"examples/p6-runtime/topic-notifications.test.mjs","17.03":"examples/p6-runtime/topic-collaboration.test.mjs","18.03":"examples/p6-runtime/topic-search.test.mjs","19.02":"examples/p6-runtime/topic-component-testing.test.mjs","19.04":"examples/p6-runtime/topic-load-testing.test.mjs","21.03":"examples/p6-runtime/topic-incident-ops.test.mjs","24.01":"examples/p7-platforms/topic-capacitor.test.mjs","24.03":"examples/p7-platforms/topic-tauri.test.mjs","24.04":"examples/p7-platforms/topic-mobile-quality.test.mjs","25.01":"examples/p7-platforms/topic-analytics.test.mjs","25.02":"examples/p7-platforms/topic-ai-systems.test.mjs","25.03":"examples/p7-platforms/topic-geo.test.mjs","25.04":"examples/p7-platforms/topic-media.test.mjs","26.03":"examples/p7-runtime/topic-privacy.test.mjs","27.01":"examples/p7-runtime/topic-capstone-web.test.mjs","27.02":"examples/p7-runtime/topic-capstone-api.test.mjs","27.03":"examples/p7-runtime/topic-capstone-workspace.test.mjs","27.04":"examples/p7-runtime/topic-capstone-delivery.test.mjs","27.05":"examples/p7-runtime/topic-final-assessment.test.mjs"});
const dependencyFiles=Object.freeze({
 '17.02':['examples/p6-runtime/topic-local-fixture.mjs'],
 '17.03':['examples/p6-runtime/topic-local-fixture.mjs','examples/p7-platforms/labs.mjs'],
 '18.03':['examples/p6-runtime/topic-local-fixture.mjs'],
 '19.02':['examples/p6-runtime/topic-local-fixture.mjs'],
 '19.04':['examples/p6-runtime/topic-local-fixture.mjs','examples/p6-quality/labs.mjs'],
 '21.03':['examples/p6-runtime/topic-local-fixture.mjs','examples/p6-operations/labs.mjs'],
 '24.01':['examples/p6-runtime/topic-local-fixture.mjs','examples/p7-platforms/labs.mjs'],
 '24.03':['examples/p6-runtime/topic-local-fixture.mjs','examples/p7-platforms/labs.mjs'],
 '24.04':['examples/p6-runtime/topic-local-fixture.mjs','examples/p7-platforms/labs.mjs'],
 '25.01':['examples/p6-runtime/topic-local-fixture.mjs','examples/p7-platforms/labs.mjs'],
 '25.02':['examples/p6-runtime/topic-local-fixture.mjs','examples/p7-platforms/labs.mjs'],
 '25.03':['examples/p6-runtime/topic-local-fixture.mjs','examples/p7-platforms/labs.mjs'],
 '25.04':['examples/p6-runtime/topic-local-fixture.mjs','examples/p7-platforms/labs.mjs'],
 '26.03':['examples/p6-runtime/topic-local-fixture.mjs','examples/p7-platforms/labs.mjs'],
 '27.01':['examples/p6-runtime/topic-local-fixture.mjs','examples/p7-platforms/labs.mjs'],
 '27.02':['examples/p6-runtime/topic-local-fixture.mjs','examples/p7-platforms/labs.mjs','examples/p6-operations/labs.mjs'],
 '27.03':['examples/p6-runtime/topic-local-fixture.mjs','examples/p7-platforms/labs.mjs'],
 '27.04':['examples/p6-runtime/topic-local-fixture.mjs','examples/p6-quality/labs.mjs','examples/p6-operations/labs.mjs','examples/p7-platforms/labs.mjs'],
 '27.05':['examples/p6-runtime/topic-local-fixture.mjs','examples/p7-platforms/labs.mjs']
});
export const topicModules=Object.freeze(Object.keys(files));
export function topicIds(module){assert.ok(topicModules.includes(module));return catalog.lessons.filter(t=>t.moduleId===module&&t.id!=='15.02.04').map(t=>t.id).sort();}
export function topicPlan(id){
 assert.match(id,/^\d{2}\.\d{2}\.0[1-8]$/);assert.ok(Object.hasOwn(files,id.slice(0,5)),'Unmapped topic');
 assert.ok(topicIds(id.slice(0,5)).includes(id),'Historical or unmapped topic');const topic=catalog.lessons.find(t=>t.id===id);assert.ok(topic&&Object.hasOwn(FAMILIES,topic.trackId));
 const source=manuscriptPath(id),manuscriptSha256=checkManuscript(topic,readFileSync(new URL(source,root),'utf8'));
 const exercise=files[id.slice(0,5)],exerciseBytes=readFileSync(new URL(exercise,root)),exerciseSha256=createHash('sha256').update(exerciseBytes).digest('hex'),exerciseSource=exerciseBytes.toString('utf8');
 const dependencyPaths=dependencyFiles[id.slice(0,5)]??[];
 if(dependencyPaths.length){const rootPath=fileURLToPath(root),imports=[...exerciseSource.matchAll(/from\s+['"](\.\.?\/[^'"]+)['"]/g)].map(([,specifier])=>relative(rootPath,resolve(rootPath,exercise.slice(0,exercise.lastIndexOf('/')),specifier))).filter(path=>path!=='scripts/late-topic-exercises.mjs');for(const path of imports)assert.ok(dependencyPaths.includes(path),'Unbound local exercise dependency: '+id+' -> '+path);}
 const dependencies=dependencyPaths.map(path=>({path,sha256:createHash('sha256').update(readFileSync(new URL(path,root))).digest('hex')}));
 return {id,title:topic.title,source,manuscriptSha256,exercise,exerciseSha256,dependencies,scope:'partial-topic-specific-exercise',publicationApproved:false};
}
export function receipt(id,checks,remaining){
 assert.ok(Array.isArray(checks)&&checks.length&&Array.isArray(remaining)&&remaining.length);
 console.log('LATE_TOPIC '+JSON.stringify({...topicPlan(id),checks,remaining,runtimeQualified:false}));
}
if(process.argv[1]&&new URL('file://'+process.argv[1]).href===import.meta.url){assert.equal(process.argv[2],'--plan');assert.equal(process.argv.length,4);console.log(JSON.stringify(topicPlan(process.argv[3]),null,2));}
