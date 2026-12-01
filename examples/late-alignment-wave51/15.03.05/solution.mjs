import {DatabaseSync,backup} from 'node:sqlite';
import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {writeFile,readFile,readdir,open} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
export async function upload(root,actor,tenant,name,bytes){if(actor!==tenant||!/^[a-z0-9_-]+$/.test(name)||bytes.length>64||!bytes.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')))return false;await writeFile(join(root,actor+'-'+name+'.quarantine'),bytes,{flag:'wx'});return true}
