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
