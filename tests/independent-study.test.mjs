import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,existsSync} from 'node:fs';import {parseStudy,changeStudy,studySummary,exportStudyBackup,mergeStudyBackup} from '../scripts/independent-study.mjs';
test('reading study is independent and roundtrips',()=>{assert.deepEqual(parseStudy(''),[]);let s=changeStudy('','15.01.01',true);assert.deepEqual(parseStudy(s),['15.01.01']);s=changeStudy(s,'24.01.01',true);assert.deepEqual(parseStudy(s),['15.01.01','24.01.01']);assert.deepEqual(parseStudy(changeStudy(s,'15.01.01',false)),['24.01.01']);});
test('invalid or corrupt storage is not overwritten',()=>{for(const raw of ['!unavailable','{}','["__proto__"]','["bad"]','[1]','null']){assert.equal(parseStudy(raw),null);assert.equal(changeStudy(raw,'15.01.01',true),null);}assert.equal(changeStudy('','bad',true),null);assert.equal(changeStudy('','15.01.01','yes'),null);});
test('only known reading IDs counted, duplicate rows and marks deduplicated',()=>{const rows=[{id:'15.01.01'},{id:'15.01.01'},{id:'24.01.01'}];assert.deepEqual(studySummary(rows,['15.01.01','15.01.01','00.01.01']),{total:2,studied:1,next:{id:'24.01.01'}});});
test('all 399 supplementary lessons have a local reference solution and study inventory',()=>{const catalog=JSON.parse(readFileSync('docs/qualification-wave52-review-catalog.json')).topics;assert.equal(catalog.length,399);assert.equal(new Set(catalog.map(x=>x.id)).size,399);for(const row of catalog){for(const file of ['README.md','starter.mjs','solution.mjs','acceptance.test.mjs'])assert.ok(existsSync(row.dir+'/'+file),row.id+' missing '+file);}const ids=catalog.map(x=>x.id);assert.equal(studySummary(catalog,ids).studied,399);assert.equal(studySummary(catalog,ids).next,null);});
test('study state cannot alter the existing completion store',()=>{const page=readFileSync('src/app/learn/[lessonId]/page.tsx','utf8'),component=readFileSync('src/components/course/ReadingStudyProgress.tsx','utf8');assert.match(page,/<ReadingStudyProgress lessonId=\{lesson.id\}/);assert.doesNotMatch(component,/markLessonComplete|useAcademy|\.progress\.complete/);assert.match(page,/robots: \{ index: false, follow: true \}/);});
const backupCatalog=[{id:'15.01.01'},{id:'24.01.01'},{id:'19.01.01'}];
test('reading backup exports known marks only and imports by union',()=>{
 const backup=exportStudyBackup('["24.01.01","00.01.01","24.01.01"]',backupCatalog);
 assert.deepEqual(JSON.parse(backup),{kind:'academy-independent-study',version:1,ids:['24.01.01']});
 assert.deepEqual(parseStudy(mergeStudyBackup('["15.01.01"]',backup,backupCatalog)),['15.01.01','24.01.01']);
 assert.deepEqual(parseStudy(mergeStudyBackup('["15.01.01","24.01.01"]',backup,backupCatalog)),['15.01.01','24.01.01']);
});
test('empty valid backup never deletes current study marks',()=>{
 const backup=exportStudyBackup('',backupCatalog);
 assert.equal(mergeStudyBackup('["15.01.01"]',backup,backupCatalog),'["15.01.01"]');
});
test('reading backup fails closed on malformed, wrong version, unknown IDs or corrupt current storage',()=>{
 const valid=exportStudyBackup('["15.01.01"]',backupCatalog);
 for(const input of ['', 'null','[]','{}',valid.replace('"version": 1','"version": 2'),valid.replace('15.01.01','00.01.01'),valid.replace('15.01.01','__proto__'),'x'.repeat(30001)]){
  assert.equal(mergeStudyBackup('',input,backupCatalog),null);
 }
 assert.equal(mergeStudyBackup('!unavailable',valid,backupCatalog),null);
 assert.equal(exportStudyBackup('{}',backupCatalog),null);
});
