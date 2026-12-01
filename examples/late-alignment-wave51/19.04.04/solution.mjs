import {DatabaseSync,backup} from 'node:sqlite';
import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {writeFile,readFile,readdir,open} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
export async function claim(path){try{const f=await open(path,'wx');await f.close();return true}catch(e){if(e.code==='EEXIST')return false;throw e}}
