/** Reproduce source-bound partial exercises without granting publication.
 * Only allowlisted disposable service suites; no arbitrary commands or user URLs. */
import assert from 'node:assert/strict';
import {readFileSync,realpathSync,lstatSync,mkdtempSync,rmSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {spawnSync,execFileSync} from 'node:child_process';
const root=realpathSync(fileURLToPath(new URL('../',import.meta.url)));
const range=moduleId=>Array.from({length:8},(_,i)=>moduleId+'.0'+(i+1));
export const suites=Object.freeze({
 data:range('13.02'),
 advanced:['13.03.01','13.03.02','13.03.04','13.03.06','13.03.07'],
 history:['13.03.03','13.03.08'],
 multi:['13.03.05'],
 setup:['13.01.01','13.01.02'],
 boundaries:['13.01.04','13.01.07','13.01.08','13.04.08'],
 config:['13.01.03','13.01.05','13.04.01','13.04.02'],
 role:['13.04.04'],
 migrations:['13.01.06','13.04.06'],
 isolation:['13.04.05','13.04.07','14.03.04'],
 'supabase-architecture':['14.01.01','14.01.02','14.01.03','14.01.06','14.01.07','14.02.05'],
 'supabase-lifecycle':['14.01.04','14.01.08'],
 'supabase-browser-auth':['14.02.02','14.02.03'],
 'supabase-auth':['14.02.01','14.02.04'],
 'supabase-realtime':['14.04.04','14.04.05','14.04.06'],
 'supabase-server':['14.03.06','14.04.07','14.04.08'],
 'supabase-api':['14.02.06','14.02.07','14.02.08','14.03.05','14.04.01','14.04.02','14.04.03'],
 supabase:['13.04.03','14.01.05','14.03.01','14.03.02','14.03.03','14.03.07','14.03.08']
});
export const suiteFor=id=>Object.keys(suites).find(s=>suites[s].includes(id));
const folders={'13.01':'p4-prisma-setup','13.02':'p4-prisma-data','13.03':'p4-prisma-advanced','13.04':'p4-prisma-supabase-integration','14.01':'p4-supabase-architecture','14.03':'p4-supabase-rls','14.02':'p4-supabase-auth','14.04':'p4-supabase-storage-realtime'};
const hash=s=>createHash('sha256').update(s).digest('hex');
const read=p=>readFileSync(join(root,p),'utf8').replaceAll('\r\n','\n');
export function sourceBinding(id){
 assert.ok(suiteFor(id),'Unknown exercise');
 const rows=JSON.parse(read('examples/'+folders[id.slice(0,5)]+'/module.json')).lessons;
 const topic=rows.find(t=>t.id===id);assert.ok(topic);
 const base='drafts/p4/labs/'+topic.slug+'/',ext=topic.extension;
 const files=['starter.'+ext,'solution.'+ext,'acceptance.md'];
 const assets=files.map(name=>read(base+name));
 return {id,sourceDigest:hash(JSON.stringify([read('drafts/p4/lessons/'+id+'.mdx'),...assets])),assets:Object.fromEntries(files.map((name,i)=>[name,hash(assets[i])]))};
}
export function verifySuiteLog(suite,log,bind=sourceBinding){
 assert.ok(Object.hasOwn(suites,suite));
 const prefix=suite==='data'?'TOPIC':['setup','boundaries','config','role','migrations','isolation'].includes(suite)?'SETUP_TOPIC':suite.startsWith('supabase-')?'API_TOPIC':suite==='supabase'?'RLS_TOPIC':'ADVANCED_TOPIC';
 const rows=[];
 for(const line of log.split(/\r?\n/)){
  const clean=line.replace(/^# /,'');
  if(!clean.startsWith(prefix+' '))continue;
  const row=JSON.parse(clean.slice(prefix.length+1));
  assert.ok(suites[suite].includes(row.id),'Unexpected topic receipt');
  assert.equal(row.sourceDigest,bind(row.id).sourceDigest,'Source mismatch '+row.id);
  assert.equal(row.publicationApproved,false);
  if(suite==='data'){assert.equal(row.positivePassed,true);assert.equal(row.negativePassed,true);}
  else {assert.ok(Array.isArray(row.checks)&&row.checks.length>0);}
  assert.ok(!rows.some(x=>x.id===row.id),'Duplicate receipt '+row.id);
  rows.push(row);
 }
 assert.deepEqual(rows.map(x=>x.id).sort(),[...suites[suite]].sort(),'Missing topic receipt');
 return {suite,topics:rows.map(r=>({id:r.id,sourceDigest:r.sourceDigest,scope:'partial-disposable-exercise',remaining:r.remaining??['independent acceptance and review obligations']})),publicationApproved:false,runtimeQualified:false};
}
function git(...args){return execFileSync('git',args,{cwd:root,encoding:'utf8',timeout:30000,maxBuffer:32*1024*1024});}
function clean(){assert.equal(git('status','--porcelain=v1','--untracked-files=all'),'','Clean source checkout required');return git('rev-parse','HEAD').trim();}
function main(){
 const [mode,value,logPath,...extra]=process.argv.slice(2);assert.ok(!extra.length);
 if(mode==='--verify-log'){
  assert.ok(logPath&&lstatSync(logPath).isFile()&&lstatSync(logPath).size<=16*1024*1024);
  console.log(JSON.stringify(verifySuiteLog(value,readFileSync(logPath,'utf8'))));return;
 }
 assert.ok(!logPath&&suiteFor(value),'Usage: --plan|--run TOPIC or --verify-log SUITE LOG');
 const suite=suiteFor(value);
 if(mode==='--plan'){console.log(JSON.stringify({suite,...sourceBinding(value),runtimeQualified:false,publicationApproved:false}));return;}
 assert.equal(mode,'--run');assert.equal(process.env.GITHUB_ACTIONS,'true','Use the isolated hosted qualification runner');
 assert.equal(process.env.RUNNER_OS,'Linux');assert.equal(process.version,'v24.11.1');
 const head=clean();let dir;
 try{
  const script=suite.startsWith('supabase')?'scripts/qualify-supabase-local.sh':'scripts/qualify-prisma-topic-data.sh';
  const args=[script];
  if(suite.startsWith('supabase')){dir=mkdtempSync(join(realpathSync(process.env.RUNNER_TEMP),'academy-review-'));args.push(dir);}
  const result=spawnSync('bash',args,{cwd:root,env:{...process.env,ACADEMY_TOPIC_SUITE:suite,ACADEMY_SUPABASE_SUITE:suite.startsWith('supabase-')?suite.slice(9):'baseline'},encoding:'utf8',timeout:2400000,maxBuffer:16*1024*1024});
  assert.ok(!result.error&&!result.signal&&result.status===0,'Disposable suite failed; inspect independent workflow');
  const evidence=verifySuiteLog(suite,result.stdout);
  assert.equal(clean(),head);
  console.log(JSON.stringify({commit:head,exercise:evidence.topics.find(t=>t.id===value),publicationApproved:false,runtimeQualified:false}));
 }finally{if(dir)rmSync(dir,{recursive:true,force:true});}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))main();
