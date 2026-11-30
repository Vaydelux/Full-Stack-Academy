import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {readingPractice} from '../scripts/reading-practice.mjs';
import {learnerReading} from '../scripts/learner-reading-wave35.mjs';
import {topicPlan} from '../scripts/late-topic-exercises.mjs';
const root=new URL('../',import.meta.url),catalog=JSON.parse(readFileSync(new URL('data/curriculum.json',root)));
test('151 exact learner paths; all remaining P5 and four P6 modules; no arbitrary command input',()=>{
 const rows=[];for(const t of catalog.lessons){const group=({15:'security',16:'redis',17:'realtime',18:'integrations',19:'p6-quality',21:'p6-operations',22:'p6-operations'})[t.trackId];if(!group)continue;const learner=learnerReading(t.id,group);if(!learner)continue;assert.equal(readingPractice(t.id,group).learnerCommand,learner.learnerCommand);assert.ok(existsSync(new URL(learner.starter,root)));assert.equal(topicPlan(t.id).source.split('/')[1],group);rows.push(t.id);}
 assert.equal(rows.length,151);assert.equal(rows.filter(id=>/^(15|16|17|18)\./.test(id)).length,119);
 for(const [id,group] of [['15.02.04','security'],['16.01.01; whoami','redis'],['18.01.01','security'],['20.01.01','p6-quality'],['22.01.01','p6-operations']])assert.equal(learnerReading(id,group),null);
});
