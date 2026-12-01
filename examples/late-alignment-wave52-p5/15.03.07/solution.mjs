import {DatabaseSync} from 'node:sqlite';import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';import {readFile,writeFile,readdir,rm} from 'node:fs/promises';import {join} from 'node:path';
export function verify(bytes,receipt,packages){return createHash('sha256').update(bytes).digest('hex')===receipt.digest&&packages.every(p=>p.integrity&&(!p.installScript||p.reviewed))}
