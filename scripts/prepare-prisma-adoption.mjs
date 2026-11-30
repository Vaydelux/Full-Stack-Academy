import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,existsSync,realpathSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash,randomBytes} from 'node:crypto';
import {assertP1Checkout} from './p1-publication-review.mjs';
import {projectPrisma} from './prisma-adoption-project.mjs';
import {prismaIds,finalPaths,prismaReceiptPath,verifyPrismaProjection} from './prisma-adoption-provenance.mjs';
const root=realpathSync(fileURLToPath(new URL('../',import.meta.url))),source=realpathSync(process.env.ACADEMY_PRISMA_ADOPTION_SOURCE),temp=realpathSync(process.env.RUNNER_TEMP),head=process.env.GITHUB_SHA;
assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.RUNNER_OS,'Linux');assert.equal(process.env.ACADEMY_PRISMA_ADOPTION,'YES');assert.notEqual(root,source);assertP1Checkout(source,{expectedHead:head});assertP1Checkout(root,{reviewOnly:true,expectedHead:head});
const git=(...a)=>execFileSync('git',a,{cwd:root,encoding:'utf8',maxBuffer:32*1024*1024,timeout:120000}),read=p=>readFileSync(join(root,p),'utf8'),sha=b=>createHash('sha256').update(b).digest('hex'),enc=x=>JSON.stringify(x,null,2)+'\n';
const eb=readFileSync(join(temp,'prisma-adoption-input','evidence.json')),tb=readFileSync(join(temp,'prisma-adoption-input','transport.json')),evidence=JSON.parse(eb),transport=JSON.parse(tb);
const {writes,receipt}=projectPrisma(read,p=>existsSync(join(root,p)),{evidence,transport,evidenceSha256:sha(eb),transportSha256:sha(tb),sourceCommit:head,qualificationDate:new Date().toISOString().slice(0,10)});
for(const [p,b] of writes){const f=join(root,p);mkdirSync(dirname(f),{recursive:true});writeFileSync(f,b);}writeFileSync(join(root,prismaReceiptPath),enc(receipt),{flag:'wx'});
const paths=[...finalPaths,prismaReceiptPath].sort();assert.equal(paths.length,118);assertP1Checkout(root,{reviewOnly:true,expectedHead:head,allowedChanges:new Set(paths)});verifyPrismaProjection(receipt,read);
git('add','--',...paths);assert.deepEqual(git('diff','--cached','--name-only','-z').split('\0').filter(Boolean).sort(),paths);git('-c','user.name=Academy disposable qualification','-c','user.email=qualification@example.test','commit','-m','Detached Prisma Setup and Data adoption candidate');
const candidate=git('rev-parse','HEAD').trim();assert.equal(git('rev-parse','HEAD^').trim(),head);const env={...process.env,GITHUB_SHA:candidate};const check=()=>{assertP1Checkout(root,{reviewOnly:true,expectedHead:candidate});verifyPrismaProjection(receipt,read);assertP1Checkout(source,{expectedHead:head});};check();
for(const script of ['verify:content','checkpoint:check','verify:offline']){execFileSync('npm',['run',script],{cwd:root,env,stdio:'inherit',timeout:5400000});check();}
// A separate canary build checks actual client assets and HTML, without supplying a real secret.
const canary='academy_nonsecret_'+randomBytes(24).toString('hex');execFileSync('npm',['run','build'],{cwd:root,env:{...env,DATABASE_URL:'postgres://fixture:'+canary+'@127.0.0.1:1/fixture',NEXT_PUBLIC_DATABASE_URL:'postgres://fixture:'+canary+'@127.0.0.1:1/fixture'},stdio:'inherit',timeout:900000});check();
execFileSync(process.execPath,['scripts/prisma-adoption-client-scan.mjs',canary],{cwd:root,env,stdio:'inherit'});const browsers=[];
for(const engine of ['chromium','firefox']){execFileSync(process.execPath,['scripts/prisma-adoption-browser.mjs',engine],{cwd:root,env:{...env,ACADEMY_CLIENT_CANARY:canary},stdio:'inherit',timeout:600000});check();const b=readFileSync(join(temp,'prisma-adoption-browser-'+engine+'.json')),r=JSON.parse(b);assert.equal(r.commit,candidate);assert.equal(r.browser,engine);assert.deepEqual(r.projection,receipt.finalProjection);assert.deepEqual(r.topics.map(t=>t.id),prismaIds);for(const t of r.topics){assert.equal(t.viewports,3);assert.equal(t.completionPersisted,true);assert.equal(t.hostedLabelVisible,true);assert.equal(t.selfAssessed,true);}browsers.push({engine,sha256:sha(b)});}
assert.deepEqual(git('diff','--name-only','-z',head,candidate).split('\0').filter(Boolean).sort(),paths);const patch=git('diff','--binary','--no-ext-diff','--full-index',head,candidate),out=join(temp,'prisma-adoption-output');mkdirSync(out);
writeFileSync(join(out,'batch-04.patch'),patch,{flag:'wx'});writeFileSync(join(out,'receipt.json'),enc({...receipt,candidateCommit:candidate,patchSha256:sha(patch),changedPaths:paths,finalOfflineGatePassed:true,finalBrowserGatePassed:true,clientCanaryPassed:true,browserReceipts:browsers,publicationApproved:false}),{flag:'wx'});
for(const {engine} of browsers)writeFileSync(join(out,'browser-'+engine+'.json'),readFileSync(join(temp,'prisma-adoption-browser-'+engine+'.json')),{flag:'wx'});
console.log(JSON.stringify({status:'qualified-patch-exported',target:442,files:paths.length,productionDeployed:false}));
