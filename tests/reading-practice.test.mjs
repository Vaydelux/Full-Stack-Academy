import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readingPractice} from '../scripts/reading-practice.mjs';
import {FAMILIES,manuscriptPath} from '../scripts/late-phase-plan.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../'+p,import.meta.url),'utf8'));
const catalog=read('data/curriculum.json'),scripts=read('package.json').scripts;
test('all 479 remaining candidates have safe explicitly scoped practice instructions',()=>{
 const topics=catalog.lessons.filter(t=>/^12\.0[45]\./.test(t.id)||/^(13|14)\./.test(t.id)||Object.hasOwn(FAMILIES,t.trackId)&&t.id!=='15.02.04');
 assert.equal(topics.length,479);
 for(const t of topics){
  const group=t.trackId==='12'?'postgresql':['13','14'].includes(t.trackId)?'p4':manuscriptPath(t.id).split('/')[1];
  const practice=readingPractice(t.id,group);assert.ok(practice,t.id);
  assert.match(practice.note,/not|restricted|requires|review/i);
  if(practice.command.startsWith('npm run '))assert.ok(Object.hasOwn(scripts,practice.command.split(' ')[2]),t.id);
 }
});
test('reject unrelated, injected, unknown and historical topic identities',()=>{
 for(const [id,group] of [['15.01.01; whoami','security'],['15.01.01','redis'],['15.02.04','security'],['13.05.01','p4'],['99.01.01','security'],['12.03.01','postgresql']])assert.equal(readingPractice(id,group),null);
});

test('exactly fourteen candidates advertise trusted editable local exercises',()=>{
 const rows=catalog.lessons.flatMap(t=>{const group=t.trackId==='12'?'postgresql':['13','14'].includes(t.trackId)?'p4':'';const p=readingPractice(t.id,group);return p?.learnerCommand?[{id:t.id,...p}]:[];});
 assert.equal(rows.length,14);
 assert.equal(rows.filter(r=>r.scope==='editable-disposable-sql').length,6);
 assert.equal(rows.filter(r=>r.scope==='editable-disposable-prisma').length,8);
 for(const r of rows){assert.ok(r.learnerCommand.includes(r.id)&&r.learnerCommand.includes('/absolute/path/to/your.'));assert.match(r.learnerNote,/trusted/);}
 assert.equal(readingPractice('12.04.01','postgresql').learnerCommand,undefined);
 assert.equal(readingPractice('14.03.01','p4').learnerCommand,undefined);
});
