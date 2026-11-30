/** Consolidate all module logs; never turn partial exercises into publication approval. */
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,writeFileSync,lstatSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {topicModules,topicIds,topicPlan} from './late-topic-exercises.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex');
export function verifyModuleLog(module,log,plan=topicPlan,ids=topicIds(module)){
 assert.ok(topicModules.includes(module));const lines=log.split(/\r?\n/);
 assert.ok(lines.some(l=>/^# fail 0$/.test(l)),'Missing successful TAP result');
 assert.ok(!lines.some(l=>/^# fail [1-9]\d*$/.test(l)),'Failed TAP result');
 const rows=lines.filter(l=>l.startsWith('# LATE_TOPIC ')).map(l=>JSON.parse(l.slice(13)));
 assert.deepEqual(rows.map(r=>r.id).sort(),[...ids].sort(),'Missing or duplicate topic receipts');
 for(const r of rows){const p=plan(r.id);for(const key of Object.keys(p))assert.deepEqual(r[key],p[key]);assert.equal(r.runtimeQualified,false);assert.equal(r.publicationApproved,false);for(const key of ['checks','remaining'])assert.ok(Array.isArray(r[key])&&r[key].length>0&&r[key].every(s=>typeof s==='string'&&s.trim().length>0));}
 return rows.sort((a,b)=>a.id.localeCompare(b.id));
}
export function consolidate(read,head){
 assert.match(head,/^[a-f0-9]{40}$/);const modules=topicModules.slice().sort().map(module=>{const b=read(module),topics=verifyModuleLog(module,b.toString('utf8'));return {module,logSha256:hash(b),topics};});
 assert.equal(modules.length,50);const all=modules.flatMap(m=>m.topics);assert.equal(all.length,399);assert.equal(new Set(all.map(t=>t.id)).size,399);
 const phases=[['P5',15,18,119],['P6',19,23,144],['P7',24,27,136]].map(([phase,min,max,count])=>{const selected=all.filter(t=>Number(t.id.slice(0,2))>=min&&Number(t.id.slice(0,2))<=max);assert.equal(selected.length,count);return {phase,topics:count,partialExercisePassed:count,fullAcceptanceApproved:0};});
 return {schemaVersion:1,commit:head,modules,phases,partialExercisePassed:399,fullyAcceptedTopics:0,humanReview:false,publicationApproved:false,productionDeployed:false};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 assert.equal(process.env.GITHUB_ACTIONS,'true');const [dir,out,...extra]=process.argv.slice(2);assert.ok(dir&&out&&!extra.length);const head=process.env.GITHUB_SHA;
 const names=topicModules.map(m=>'late-topic-'+m+'-'+head).sort();assert.deepEqual(readdirSync(dir).sort(),names);
 const report=consolidate(module=>{const p=join(dir,'late-topic-'+module+'-'+head,'late-topic-'+module+'.log'),s=lstatSync(p);assert.ok(s.isFile()&&!s.isSymbolicLink()&&s.size<=16*1024*1024);return readFileSync(p);},head);
 writeFileSync(out,JSON.stringify(report,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify({modules:50,topics:399,phases:report.phases,publicationApproved:false}));
}
