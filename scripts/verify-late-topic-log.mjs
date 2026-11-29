import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {topicPlan,topicModules,topicIds} from './late-topic-exercises.mjs';
const [module,file,...extra]=process.argv.slice(2);
assert.ok(!extra.length&&topicModules.includes(module)&&file);
const lines=readFileSync(file,'utf8').split(/\r?\n/);assert.ok(lines.some(l=>/^# fail 0$/.test(l)),'Missing successful TAP result');
const rows=lines.filter(l=>/^# LATE_TOPIC /.test(l)).map(l=>JSON.parse(l.slice('# LATE_TOPIC '.length)));
const expected=topicIds(module);assert.equal(rows.length,expected.length);assert.deepEqual(rows.map(r=>r.id).sort(),expected);
for(const r of rows){const p=topicPlan(r.id);for(const k of Object.keys(p))assert.deepEqual(r[k],p[k]);assert.equal(r.runtimeQualified,false);assert.ok(r.checks.length&&r.remaining.length);}
console.log(JSON.stringify({module,verifiedPartialReceipts:rows.length,publicationApproved:false}));
