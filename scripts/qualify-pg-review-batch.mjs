/** Independent PostgreSQL review evidence; no writes to live curriculum. */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,rmSync,writeFileSync,realpathSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {connectionEnvironment} from './persistence-sql-runner.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),mode=process.argv[2];
assert.ok(['performance','operations'].includes(mode));assert.equal(process.argv.length,3);
assert.equal(process.env.GITHUB_ACTIONS,'true');
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',timeout:30000,maxBuffer:32*1024*1024});
const head=git('rev-parse','HEAD').trim();const clean=()=>{assert.equal(git('rev-parse','HEAD').trim(),head);assert.equal(git('status','--porcelain=v1','--untracked-files=all'),'');};clean();
const id=mode==='performance'?'12.04':'12.05';
const cli=(args,env=process.env)=>JSON.parse(execFileSync(process.execPath,args,{cwd:root,env,encoding:'utf8',timeout:600000,maxBuffer:8*1024*1024}));
const pack=cli(['scripts/publish-academy.mjs','--project',id]);assert.equal(pack.commit,head);assert.equal(pack.applicable,false);
const env=mode==='operations'?{...process.env,PG_TEST_URL:process.env.ACADEMY_PG_BACKUP_URL}:process.env;
try{
 const evidence=cli(['scripts/publish-academy.mjs','--collect-runtime-evidence',id,pack.output],env);
 assert.equal(evidence.artifacts.length,mode==='performance'?8:5);assert.equal(evidence.publicationApproved,false);
 const out=realpathSync(process.env.RUNNER_TEMP);
 for(const a of evidence.artifacts){const body=readFileSync(join(pack.output,'artifacts',a.name));assert.equal(createHash('sha256').update(body).digest('hex'),a.sha256);writeFileSync(join(out,'pg-review-'+a.name),body,{flag:'wx'});}
 const supplemental=[];
 if(mode==='operations'){
  const conn=connectionEnvironment(process.env.PG_TEST_URL,process.env.ACADEMY_ISOLATED_PG);
  const sql=text=>execFileSync('psql',['-X','--no-password','-q','-A','-t','-v','ON_ERROR_STOP=1'],{env:conn,input:text+'\n',encoding:'utf8',timeout:15000}).trim();
  const read=p=>readFileSync(join(root,p),'utf8');
  const pair=(slug,topic)=>{
   const base='drafts/postgresql/labs/'+slug+'/',red=read(base+'starter.sql'),green=read(base+'solution.sql'),acceptance=read(base+'acceptance.md'),article=read('drafts/postgresql/lessons/'+topic+'.mdx');
   const f=String.fromCharCode(96).repeat(3);assert.deepEqual([...article.matchAll(new RegExp(f+'sql\\n([\\s\\S]*?)\\n'+f,'g'))].map(m=>m[1].trim()),[red.trim(),green.trim()]);
   return {red,green,sourceDigest:createHash('sha256').update(JSON.stringify([article,red,green,acceptance])).digest('hex')};
  };
  const role=pair('least-privilege-roles','12.05.05');
  assert.equal(sql(role.red),'academy_sql');
  assert.equal(sql(role.green),'academy_sql|f|f|f|t');
  assert.equal(sql("DO $$ BEGIN BEGIN CREATE ROLE academy_denied_role; RAISE EXCEPTION 'create role unexpectedly allowed'; EXCEPTION WHEN insufficient_privilege THEN NULL; END; BEGIN PERFORM * FROM pg_authid; RAISE EXCEPTION 'private catalog unexpectedly readable'; EXCEPTION WHEN insufficient_privilege THEN NULL; END; END $$; SELECT 'denied';"),'denied');
  supplemental.push({id:'12.05.05',sourceDigest:role.sourceDigest,checks:['actual non-superuser role flags','CREATE ROLE denied','private pg_authid read denied'],remaining:['dedicated application schema grants and unrelated schema denial']});
  const pool=pair('pooler-capacity-plan','12.05.06');
  const max=Number(sql(pool.red)),[cap,reserved,observed]=sql(pool.green).split('|').map(Number);
  assert.equal(max,cap);assert.ok(cap>reserved&&observed>0&&observed<=cap);
  supplemental.push({id:'12.05.06',sourceDigest:pool.sourceDigest,checks:['actual max_connections and reserved capacity','observed pg_stat_activity'],observations:{cap,reserved,observed},remaining:['actual pooler mode, load and session compatibility']});
 }
 clean();
 const receipt={commit:head,moduleId:id,artifacts:evidence.artifacts,supplemental,manualRemaining:evidence.manualRemaining,publicationApproved:false,runtimeQualified:false};
 writeFileSync(join(out,'pg-review-'+id+'-receipt.json'),JSON.stringify(receipt,null,2)+'\n',{flag:'wx'});
 console.log(JSON.stringify(receipt));
}finally{rmSync(pack.output,{recursive:true,force:true});}
