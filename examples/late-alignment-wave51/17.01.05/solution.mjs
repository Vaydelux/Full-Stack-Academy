import {DatabaseSync,backup} from 'node:sqlite';
import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {writeFile,readFile,readdir,open} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
export function presence(){const m=new Map();return{beat(actor,doc,now){if(actor.tenant!==doc.tenant)return false;m.set(doc.id+':'+actor.id,{doc:doc.id,user:actor.id,until:now+10});return true},list(doc,now){return [...m.values()].filter(x=>x.doc===doc.id&&x.until>now).map(x=>x.user).sort()}}}
