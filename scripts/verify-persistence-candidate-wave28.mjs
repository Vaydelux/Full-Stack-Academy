/** Reconstitute exact detached candidate and check all predecessor and new topic hashes. */
import assert from 'node:assert/strict';
import {readFileSync,lstatSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {remainingIds,remainingReceiptPath,verifyRemainingProjection,hasRemainingProvenance,hash} from './remaining-persistence-provenance-wave28.mjs';
import {prismaIds,hasPrismaAdoptionProvenance} from './prisma-adoption-provenance.mjs';
import {assertP1Checkout} from './p1-publication-review.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),[mode,dir,...extra]=process.argv.slice(2);assert.ok(['apply','verify'].includes(mode)&&dir&&!extra.length);assert.equal(process.env.GITHUB_ACTIONS,'true');
const read=p=>readFileSync(join(root,p),'utf8'),git=(...a)=>execFileSync('git',a,{cwd:root,encoding:'utf8',maxBuffer:32*1024*1024});
const f=p=>{const path=join(dir,p),s=lstatSync(path);assert.ok(s.isFile()&&!s.isSymbolicLink()&&s.size<16*1024*1024);return readFileSync(path);},meta=JSON.parse(f('candidate.json')),patch=f('candidate.patch');assert.equal(meta.sourceCommit,process.env.ACADEMY_WAVE28_HEAD);assert.equal(hash(patch),meta.patchSha256);assert.equal(meta.applicable,false);assert.equal(meta.publicationApproved,false);assert.equal(meta.qualificationOnly,true);assert.equal(meta.paths.length,455);
const paths=patch.toString('utf8').split('\n').filter(l=>l.startsWith('diff --git ')).map(l=>{const m=l.match(/^diff --git a\/([A-Za-z0-9._/-]+) b\/\1$/);assert.ok(m);return m[1];}).sort();assert.deepEqual(paths,meta.paths);assert.equal(new Set(paths).size,455);assert.ok(!/^(?:GIT binary patch|deleted file mode|new file mode (?!100644$)|old mode|new mode|rename from|rename to|copy from|copy to)/m.test(patch.toString('utf8')));
if(mode==='apply'){assertP1Checkout(root,{reviewOnly:true,expectedHead:meta.sourceCommit});git('apply','--check','--index',join(dir,'candidate.patch'));git('apply','--index',join(dir,'candidate.patch'));assert.deepEqual(git('diff','--cached','--name-only','-z').split('\0').filter(Boolean).sort(),paths);git('-c','user.name=Academy disposable candidate','-c','user.email=qualification@example.test','commit','-m','Detached Wave 28 qualification only');}
const head=assertP1Checkout(root,{reviewOnly:true});assert.equal(git('rev-parse','HEAD^').trim(),meta.sourceCommit);assert.deepEqual(git('diff','--name-only','-z',meta.sourceCommit,head).split('\0').filter(Boolean).sort(),paths);assert.equal(JSON.parse(read('docs/checkpoint.json')).snapshot.publishedLessons,490);
const e=JSON.parse(read(remainingReceiptPath));assert.deepEqual(e.finalProjection,meta.projection);verifyRemainingProjection(e,read);
for(const id of [...prismaIds,...remainingIds]){const m=JSON.parse(read('src/content/lessons/'+id+'.meta.json'));assert.ok(prismaIds.includes(id)?hasPrismaAdoptionProvenance(m,read):hasRemainingProvenance(m,read),'Topic provenance drift '+id);}
console.log(JSON.stringify({commit:head,target:490,topics:64,qualificationOnly:true,applicable:false,publicationApproved:false}));
