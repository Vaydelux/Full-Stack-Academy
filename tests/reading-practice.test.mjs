import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readingPractice} from '../scripts/reading-practice.mjs';
import {extractWrittenPractice} from '../scripts/reading-edition.mjs';
import {collectStagedManuscripts} from '../scripts/staged-inventory.mjs';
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

test('written practice recognizes both manuscript guidance conventions',()=>{
 for(const prefix of ['**Instructor marking guide:**','**Instructor rubric:**','**Instructor assessment:**','**Assessment:**','Marking guide:']){
  const result=extractWrittenPractice('## Knowledge check\n\n1. Explain the rule.\n2. Give a negative case.\n\n'+prefix+' Use evidence.\n\n## Reference\n\nDo not capture this.');
  assert.deepEqual(result,{questions:['Explain the rule.','Give a negative case.'],guide:'Use evidence.'});
 }
 assert.deepEqual(extractWrittenPractice('## Context\nNo assessment.'),{questions:[],guide:''});
});
test('written practice extraction remains source-bound across the supplementary inventory',()=>{
 const inventory=read('docs/qualification-wave52-review-catalog.json').topics;
 const records=new Map(collectStagedManuscripts(process.cwd(),catalog).map(row=>[row.id,row]));
 let written=0,guided=0;
 for(const {id} of inventory){
  const record=records.get(id);assert.ok(record,id);
  const result=extractWrittenPractice(record.source);
  for(const q of result.questions)assert.ok(record.source.includes(q),id);
  if(result.questions.length)written++;
  if(result.guide){guided++;assert.ok(record.source.includes(result.guide)||result.guide.split('\n').every(line=>record.source.includes(line)),id);}
 }
 assert.equal(written,inventory.length,'Every reading topic needs written questions');assert.equal(guided,inventory.length,'Every reading topic needs source-bound assessment guidance');
 console.log('WRITTEN_PRACTICE_INVENTORY '+JSON.stringify({topics:inventory.length,written,guided}));
});

test('capstone roadmap links all 40 canonical topics across five phases',()=>{
 const rows=catalog.lessons.filter(t=>t.trackId==='27');
 assert.equal(rows.length,40);
 const phases=catalog.modules.filter(m=>m.track==='27');
 assert.equal(phases.length,5);
 for(const phase of phases){const items=rows.filter(t=>t.moduleId===phase.id);assert.equal(items.length,8);assert.ok(items.some(t=>t.id===phase.id+'.08'));}
 const page=readFileSync('src/app/learn/projects/page.tsx','utf8');
 for(const phase of phases)assert.ok(page.includes(phase.id),phase.id);
 assert.match(page,/data-capstone-topic/);
});

test('applied workbook covers all capstone topics and other tracks exactly once',()=>{
 const workbook=read('data/applied-learning-workbook.json');
 assert.equal(workbook.version,1);
 const expected=catalog.lessons.filter(x=>x.trackId==='27').map(x=>x.id).sort();
 assert.deepEqual(workbook.topics.map(x=>x.id).sort(),expected);
 assert.deepEqual(workbook.tracks.map(x=>x.id).sort(),catalog.tracks.filter(x=>x.id!=='27').map(x=>x.id).sort());
 for(const row of workbook.topics)for(const key of ['task','worked','negative','artifact'])assert.ok(typeof row[key]==='string'&&row[key].trim().length>30,row.id+' '+key);
 for(const row of workbook.tracks)for(const key of ['task','check'])assert.ok(row[key].trim().length>30,row.id+' '+key);
 assert.equal(new Set(workbook.topics.map(x=>x.task)).size,40);
 assert.equal(new Set(workbook.tracks.map(x=>x.task)).size,27);
 console.log('APPLIED_WORKBOOK '+JSON.stringify({capstone:workbook.topics.length,trackPractice:workbook.tracks.length}));
});
