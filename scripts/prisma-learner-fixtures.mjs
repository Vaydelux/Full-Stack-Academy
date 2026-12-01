import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,lstatSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
const [id,dir,mode,...rest]=process.argv.slice(2);assert.ok(!rest.length&&/^13\.02\.0[1-8]$/.test(id));assert.equal(process.env.GITHUB_ACTIONS,'true');assert.ok(lstatSync(dir).isDirectory());
const n=Number(id.at(-1)),root=new URL('../',import.meta.url),manifest=JSON.parse(readFileSync(new URL('examples/p4-prisma-data/module.json',root),'utf8')),topic=manifest.lessons.find(t=>t.id===id);assert.ok(topic);
const correct=readFileSync(new URL('drafts/p4/labs/'+topic.slug+'/solution.ts',root),'utf8');
const wrong=[
 'async function getTask(db: PrismaClient, tenantId: string, taskId: number){return null;}',
 'async function listTasks(db: PrismaClient, tenantId: string){return [];}',
 'async function renameTask(db: PrismaClient, tenantId: string, taskId: number, title: string){return {updated:true};}',
 'return;',
 'return [];',
 'return {status:200,error:"unsafe"};',
 'return [];',
 'export async function listProjectTasks(db: PrismaClient, trustedTenantId: string, projectId: number){return [];}'
][n-1];
if(mode==='--verify'){
 const log=readFileSync(join(dir,'correct.log'),'utf8'),rows=log.split(/\r?\n/).map(l=>l.replace(/^# /,'')).filter(l=>l.startsWith('LEARNER_RESULT ')).map(l=>JSON.parse(l.slice('LEARNER_RESULT '.length)));assert.equal(rows.length,1);assert.match(log,/^# tests 1\r?$/m);assert.match(log,/^# pass 1\r?$/m);assert.match(log,/^# fail 0\r?$/m);
 const r=rows[0];assert.equal(r.id,id);assert.equal(r.learnerSha256,createHash('sha256').update(correct).digest('hex'));assert.equal(r.positivePassed,true);assert.equal(r.negativePassed,true);assert.equal(r.publicationApproved,false);assert.ok(!/^# TOPIC /m.test(log));console.log(JSON.stringify({id,wrongRejected:true,correctAccepted:true,learnerSha256:r.learnerSha256,publicationApproved:false}));
}else{assert.equal(mode,undefined);writeFileSync(join(dir,'correct.ts'),correct,{flag:'wx'});writeFileSync(join(dir,'wrong.ts'),wrong,{flag:'wx'});}
