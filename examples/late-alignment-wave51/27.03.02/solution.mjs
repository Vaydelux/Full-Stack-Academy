import {DatabaseSync,backup} from 'node:sqlite';
import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {writeFile,readFile,readdir,open} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
export async function save(dir,actor,tenant,name,bytes){if(!actor||actor.tenant!==tenant||!/^\w{1,32}$/.test(name)||bytes.length>128)return null;const id=randomUUID();await writeFile(join(dir,id),bytes,{flag:'wx'});return id}
