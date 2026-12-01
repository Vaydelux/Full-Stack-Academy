import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {projectPrisma} from '../scripts/prisma-adoption-project.mjs';
import {finalPaths,validatePrismaReceipt,verifyPrismaProjection,hasPrismaAdoptionProvenance,prismaReceiptPath,prismaIds,prismaEvidenceCommit,prismaEvidenceRun} from '../scripts/prisma-adoption-provenance.mjs';
import {buildPersistencePlan} from '../scripts/persistence-release-plan.mjs';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8'),exists=p=>existsSync(new URL(p,root));
test('deterministic real source projection refuses missing transport identity or altered lesson bytes',()=>{
 const sourceCommit='a'.repeat(40),plan=buildPersistencePlan(JSON.parse(read('data/curriculum.json')),read),topics=plan.modules.filter(m=>['13.01','13.02'].includes(m.id)).flatMap(m=>m.topics).map(t=>({id:t.id,sourceBindings:t.bindings,sourceDigest:'b'.repeat(64),receiptSha256:'c'.repeat(64),remaining:['manual fixture review'],partialSuitePassed:true,fullAcceptanceApproved:false}));
 const evidence={sourceCommit,evidenceCommit:prismaEvidenceCommit,evidenceRun:prismaEvidenceRun,modules:['13.01','13.02'],topics,supplemental:Array.from({length:13},()=>({fixture:true})),artifacts:Array.from({length:17},(_,i)=>({id:i+1,digest:'sha256:'+'d'.repeat(64)})),fullAcceptanceApproved:false};
 const transport={commit:sourceCommit,id:'13.01.04',sourceDigest:'b'.repeat(64),tlsVerified:true,untrustedCertificateRejected:true,concurrentPoolPassed:true,connections:3,readOnlyRole:true,publicationApproved:false};
 const opts={sourceCommit,qualificationDate:'2026-11-30',evidence,transport,evidenceSha256:'e'.repeat(64),transportSha256:'f'.repeat(64)};
 const a=projectPrisma(read,exists,opts),b=projectPrisma(read,exists,opts);assert.deepEqual(a.receipt,b.receipt);assert.equal(a.writes.size,117);assert.deepEqual([...a.writes.keys()],finalPaths);assert.equal(validatePrismaReceipt(a.receipt),true);assert.equal(JSON.parse(a.writes.get('docs/checkpoint.json')).snapshot.publishedLessons,442);
 const overlay=p=>p===prismaReceiptPath?JSON.stringify(a.receipt):a.writes.get(p)??read(p);verifyPrismaProjection(a.receipt,overlay);
 for(const id of prismaIds){const path='src/content/lessons/'+id+'.meta.json',meta=JSON.parse(overlay(path));assert.equal(hasPrismaAdoptionProvenance(meta,overlay),true);assert.equal(hasPrismaAdoptionProvenance(meta,p=>p===path?overlay(p)+' ':overlay(p)),false);}
 assert.throws(()=>projectPrisma(read,exists,{...opts,transport:{...transport,sourceDigest:'0'.repeat(64)}}));assert.throws(()=>projectPrisma(read,exists,{...opts,transport:{...transport,connections:1}}));assert.throws(()=>projectPrisma(read,exists,{...opts,transport:{...transport,untrustedCertificateRejected:false}}));
});
