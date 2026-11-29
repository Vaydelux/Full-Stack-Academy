import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {FAMILIES,manuscriptPath,checkManuscript} from './late-phase-plan.mjs';
const root=new URL('../',import.meta.url);
const catalog=JSON.parse(readFileSync(new URL('data/curriculum.json',root),'utf8'));
const files=Object.freeze({'16.01':'examples/p5-distributed-runtime/topic-cache.test.mjs','19.01':'examples/p6-runtime/topic-testing.test.mjs','24.02':'examples/p7-runtime/topic-offline.test.mjs'});
export function topicPlan(id){
 assert.match(id,/^(16\.01|19\.01|24\.02)\.0[1-8]$/);
 const topic=catalog.lessons.find(t=>t.id===id);assert.ok(topic&&Object.hasOwn(FAMILIES,topic.trackId));
 const source=manuscriptPath(id),manuscriptSha256=checkManuscript(topic,readFileSync(new URL(source,root),'utf8'));
 const exercise=files[id.slice(0,5)],exerciseSha256=createHash('sha256').update(readFileSync(new URL(exercise,root))).digest('hex');
 return {id,title:topic.title,source,manuscriptSha256,exercise,exerciseSha256,scope:'partial-topic-specific-exercise',publicationApproved:false};
}
export function receipt(id,checks,remaining){
 assert.ok(Array.isArray(checks)&&checks.length&&Array.isArray(remaining)&&remaining.length);
 console.log('LATE_TOPIC '+JSON.stringify({...topicPlan(id),checks,remaining,runtimeQualified:false}));
}
if(process.argv[1]&&new URL('file://'+process.argv[1]).href===import.meta.url){assert.equal(process.argv[2],'--plan');assert.equal(process.argv.length,4);console.log(JSON.stringify(topicPlan(process.argv[3]),null,2));}
