import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {manuscriptPath} from './late-phase-plan.mjs';
import {validateRootAudit} from './root-audit-report.mjs';
export const suites=Object.freeze({
 meili:{ids:['18.03.06','18.03.08'],file:'search.mjs',remaining:'real production search workload, relevance and availability'},
 typesense:{ids:['18.03.06','18.03.08'],file:'search.mjs',remaining:'real production search workload, relevance and availability'},
 mail:{ids:['17.02.03','18.02.03','18.02.08'],file:'mail.py',remaining:'external mail provider, delivery to actual inboxes, uncertain send recovery and persistent outbox'},
 storage:{ids:['18.01.03','18.01.04','25.04.05'],file:'storage.mjs',remaining:'managed cloud IAM, CDN, lifecycle and security review'},
 livekit:{ids:['25.04.04'],file:'livekit.mjs',remaining:'real participant signaling, TURN, browser media transport and device acceptance'},
 yjs:{ids:['17.03.04','17.03.07'],file:'yjs.mjs',npm:true,remaining:'real collaboration transport, persistent updates, device and authorization'},
 email:{ids:['17.02.04','18.02.02'],file:'email.mjs',npm:true,remaining:'email-client visual compatibility, localization and accessibility'},
 ai:{ids:['25.02.01','25.02.03'],file:'ai.mjs',npm:true,remaining:'actual model provider, prompt injection evaluation, cost and grounding'}
});
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
export function buildReceipt({suite,commit,engine,log,read,artifact}){
 assert.ok(Object.hasOwn(suites,suite));assert.match(commit,/^[a-f0-9]{40}$/);
 assert.ok(engine.trim()&&engine.length<=32768);assert.ok(log.length&&log.length<=8*1024*1024);
 const cfg=suites[suite],ids=log.split(/\r?\n/).filter(l=>l.startsWith('ACADEMY_INTEGRATION_PASS ')).map(l=>l.slice('ACADEMY_INTEGRATION_PASS '.length));
 assert.deepEqual(ids,cfg.ids,'Missing, duplicate or out-of-order acceptance markers');
 const files=['.github/workflows/integration-runtime-wave.yml','scripts/qualify-integration-runtime.sh','scripts/integration-runtime-receipts.mjs','scripts/late-phase-plan.mjs','scripts/root-audit-report.mjs','examples/nestjs-vertical/scripts/lock-integrity.mjs','examples/p7-integration-runtime/'+cfg.file];
 if(['meili','typesense','storage','livekit'].includes(suite))files.push('examples/p7-integration-runtime/common.mjs');
 const dependencies=files.map(path=>({path,sha256:hash(read(path))}));
 const generated=[];
 if(cfg.npm){
  const manifest=artifact('package.json'),lock=artifact('package-lock.json'),audit=artifact('npm-audit.json');
  const report=validateRootAudit({status:0,stdout:audit.toString('utf8')});
  assert.equal(report.metadata.vulnerabilities.high,0);assert.equal(report.metadata.vulnerabilities.critical,0);
  const pkg=JSON.parse(manifest),graph=JSON.parse(lock);assert.deepEqual(graph.packages[''].dependencies,pkg.dependencies);
  for(const [name,version] of Object.entries(pkg.dependencies))assert.equal(graph.packages['node_modules/'+name]?.version,version);
  for(const [path,bytes] of [['package.json',manifest],['package-lock.json',lock],['npm-audit.json',audit]])generated.push({path,sha256:hash(bytes)});
 }
 return {schemaVersion:1,suite,commit,engine:engine.trim(),logSha256:hash(log),dependencies,generated,topics:ids.map(id=>({id,manuscriptSha256:hash(read(manuscriptPath(id))),scope:'supplemental-integration-fixture',remaining:[cfg.remaining,'independent human review'],runtimeQualified:false,publicationApproved:false})),publicationApproved:false};
}
const self=fileURLToPath(import.meta.url);
if(process.argv[1]&&resolve(process.argv[1])===self){
 const [suite,dir,...extra]=process.argv.slice(2);assert.ok(dir&&!extra.length);
 const root=fileURLToPath(new URL('../',import.meta.url)),commit=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();assert.equal(commit,process.env.GITHUB_SHA);
 const read=path=>readFileSync(join(root,path)),artifact=path=>readFileSync(join(dir,path));
 const receipt=buildReceipt({suite,commit,engine:artifact('engine.txt').toString('utf8'),log:artifact('execution.log').toString('utf8'),read,artifact});
 writeFileSync(join(dir,'receipt.json'),JSON.stringify(receipt,null,2)+'\n',{flag:'wx'});
 console.log(JSON.stringify({suite,topics:receipt.topics.length,publicationApproved:false}));
}
