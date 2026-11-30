/** Verify the actual archive bytes before invoking any restore process. */
import assert from 'node:assert/strict';
import {createHash,timingSafeEqual} from 'node:crypto';
import {readFileSync,lstatSync} from 'node:fs';
export function archiveDigest(bytes){
 assert.ok(Buffer.isBuffer(bytes)&&bytes.length>=5&&bytes.length<=8*1024*1024,'Invalid archive size');
 assert.equal(bytes.subarray(0,5).toString(),'PGDMP','Not a custom PostgreSQL archive');
 return createHash('sha256').update(bytes).digest('hex');
}
export function verifyArchive(path,expected){
 assert.match(expected,/^[a-f0-9]{64}$/);
 const st=lstatSync(path);assert.ok(st.isFile()&&!st.isSymbolicLink()&&st.size<=8*1024*1024,'Unsafe archive path');
 const actual=archiveDigest(readFileSync(path));
 assert.ok(timingSafeEqual(Buffer.from(actual,'hex'),Buffer.from(expected,'hex')),'Archive checksum mismatch');
 return actual;
}
export function restoreVerifiedArchive(path,expected,restore){
 assert.equal(typeof restore,'function');
 verifyArchive(path,expected);
 return restore(path);
}
