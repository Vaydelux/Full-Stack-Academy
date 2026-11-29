import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {topicPlan} from './late-topic-exercises.mjs';
const [module,file,...extra]=process.argv.slice(2);
assert.ok(!extra.length&&['16.01','19.01','24.02'].includes(module)&&file);
const rows=readFileSync(file,'utf8').split(/\r?\n/).filter(l=>/^# LATE_TOPIC /.test(l)).map(l=>JSON.parse(l.slice('# LATE_TOPIC '.length)));
assert.equal(rows.length,8);assert.deepEqual(rows.map(r=>r.id).sort(),Array.from({length:8},(_,i)=>module+'.0'+(i+1)));
for(const r of rows){const p=topicPlan(r.id);for(const k of Object.keys(p))assert.deepEqual(r[k],p[k]);assert.equal(r.runtimeQualified,false);assert.ok(r.checks.length&&r.remaining.length);}
console.log(JSON.stringify({module,verifiedPartialReceipts:rows.length,publicationApproved:false}));
