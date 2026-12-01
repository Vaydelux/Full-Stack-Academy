/** Build a detached candidate only. No patch is eligible for integration yet. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,existsSync,realpathSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {projectPrisma} from './prisma-adoption-project.mjs';
import {projectRemaining} from './remaining-persistence-project-wave28.mjs';
import {prismaReceiptPath,prismaIds,hasPrismaAdoptionProvenance} from './prisma-adoption-provenance.mjs';
import {remainingReceiptPath,remainingIds,verifyRemainingProjection,hash} from './remaining-persistence-provenance-wave28.mjs';
import {assertP1Checkout} from './p1-publication-review.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),source=realpathSync(process.env.ACADEMY_WAVE28_SOURCE),head=process.env.GITHUB_SHA;
const [input,out,...extra]=process.argv.slice(2);assert.ok(input&&out&&!extra.length);assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.RUNNER_OS,'Linux');assert.notEqual(realpathSync(root),source);
assertP1Checkout(source,{expectedHead:head});assertP1Checkout(root,{reviewOnly:true,expectedHead:head});const git=(...a)=>execFileSync('git',a,{cwd:root,encoding:'utf8',timeout:120000,maxBuffer:32*1024*1024}),read=p=>readFileSync(join(root,p),'utf8'),exists=p=>existsSync(join(root,p)),enc=x=>JSON.stringify(x,null,2)+'\n';
const eb=JSON.parse(readFileSync(input));assert.equal(eb.sourceCommit,head);
const a=projectPrisma(read,exists,{evidence:eb.setup,transport:eb.transport,evidenceSha256:eb.setupSha256,transportSha256:eb.transportSha256,sourceCommit:eb.setup.sourceCommit,qualificationDate:'2026-11-30'});
const pre=new Map(a.writes);pre.set(prismaReceiptPath,enc(a.receipt));const overlay=p=>pre.get(p)??read(p);
const b=projectRemaining(overlay,p=>pre.has(p)||exists(p),{packets:eb.packets,supplemental:eb.supplemental,sourceCommit:head,qualificationDate:'2026-11-30'});
const all=new Map([...pre,...b.writes,[remainingReceiptPath,enc(b.receipt)]]);assert.equal(all.size,455);
for(const [p,s] of all){const f=join(root,p);mkdirSync(dirname(f),{recursive:true});writeFileSync(f,s);}
verifyRemainingProjection(b.receipt,read);for(const id of prismaIds)assert.ok(hasPrismaAdoptionProvenance(JSON.parse(read('src/content/lessons/'+id+'.meta.json')),read));
assertP1Checkout(root,{reviewOnly:true,expectedHead:head,allowedChanges:new Set(all.keys())});git('add','--',...all.keys());assert.deepEqual(git('diff','--cached','--name-only','-z').split('\0').filter(Boolean).sort(),[...all.keys()].sort());git('-c','user.name=Academy disposable candidate','-c','user.email=qualification@example.test','commit','-m','Detached 490-lesson adoption-shape preflight');
const candidate=git('rev-parse','HEAD').trim(),patch=git('diff','--binary','--full-index',head,candidate);mkdirSync(out);writeFileSync(join(out,'candidate.patch'),patch,{flag:'wx'});writeFileSync(join(out,'candidate.json'),enc({sourceCommit:head,candidateCommit:candidate,patchSha256:hash(patch),paths:[...all.keys()].sort(),baseline:426,target:490,remainingTopics:remainingIds,projection:b.receipt.finalProjection,qualificationOnly:true,applicable:false,fullAcceptanceApproved:false,publicationApproved:false}),{flag:'wx'});assertP1Checkout(source,{expectedHead:head});console.log('Detached 490-lesson preflight exported; 455 files, no application permission.');
