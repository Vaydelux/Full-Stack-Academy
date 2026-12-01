import {DatabaseSync,backup} from 'node:sqlite';
import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {writeFile,readFile,readdir,open} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
export async function resume(url,last,seen){const r=await fetch(url,{headers:{'last-event-id':String(last)}});if(r.status===401)return 'stop';for(const e of await r.json())if(e.id>last)seen.add(e.id);return Math.max(last,...seen)}
