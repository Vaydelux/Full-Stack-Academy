import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync,symlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {archiveDigest,verifyArchive,restoreVerifiedArchive} from '../scripts/pg-backup-integrity.mjs';
test('tampered and malformed archive never invokes restore; valid file invokes exactly once',()=>{
 const dir=mkdtempSync(join(tmpdir(),'academy-integrity-'));
 try{
  const good=Buffer.from('PGDMP synthetic bytes'),digest=archiveDigest(good),valid=join(dir,'valid.dump'),bad=join(dir,'bad.dump'),link=join(dir,'link.dump');
  writeFileSync(valid,good);writeFileSync(bad,Buffer.from('PGDMP altered bytes'));let calls=0;const restore=()=>++calls;
  assert.throws(()=>restoreVerifiedArchive(bad,digest,restore),/checksum mismatch/);
  assert.throws(()=>restoreVerifiedArchive(valid,'0'.repeat(64),restore),/checksum mismatch/);
  writeFileSync(bad,'not an archive');assert.throws(()=>restoreVerifiedArchive(bad,digest,restore),/custom PostgreSQL archive/);
  if(process.platform!=='win32'){symlinkSync(valid,link);assert.throws(()=>verifyArchive(link,digest),/Unsafe archive path/);}
  assert.equal(calls,0);assert.equal(restoreVerifiedArchive(valid,digest,restore),1);assert.equal(calls,1);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
