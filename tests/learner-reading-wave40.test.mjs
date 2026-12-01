import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {topicModules,topicIds,topicPlan} from '../scripts/late-topic-exercises.mjs';
import {learnerReading} from '../scripts/learner-reading-wave40.mjs';
import {learnerReading as previous} from '../scripts/learner-reading-wave35.mjs';
import {readingPractice} from '../scripts/reading-practice.mjs';
test('all 399 verified topic IDs have exact learner paths; original 151 commands preserved',()=>{
 const ids=topicModules.flatMap(topicIds);assert.equal(ids.length,399);let preserved=0;
 for(const id of ids){const group=topicPlan(id).source.split('/')[1],p=learnerReading(id,group);assert.ok(p,id);assert.equal(readingPractice(id,group).learnerCommand,p.learnerCommand);assert.ok(existsSync(new URL('../'+p.starter,import.meta.url)));assert.ok(existsSync(new URL('../'+p.starter.replace(/starter\.mjs$/,'acceptance.test.mjs'),import.meta.url)));assert.match(p.note,/not production/);const old=previous(id,group);if(old){assert.deepEqual(p,old);preserved++;}assert.equal(learnerReading(id,'foreign'),null);}
 assert.equal(preserved,151);for(const id of ['15.02.04','27.06.01','27.05.09','27.01.01; whoami','99.01.01'])assert.equal(learnerReading(id,'p7-enterprise'),null);
});
