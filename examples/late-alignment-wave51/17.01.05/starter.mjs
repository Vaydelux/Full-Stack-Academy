import {DatabaseSync,backup} from 'node:sqlite';
import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {writeFile,readFile,readdir,open} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
export function presence(){const m=new Map();return{beat(actor,doc,now){m.set(actor.id,actor.id);return true},list(){return [...m.values()].sort()}}}
