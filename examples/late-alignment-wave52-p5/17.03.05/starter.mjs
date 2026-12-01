import {DatabaseSync} from 'node:sqlite';import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';import {readFile,writeFile,readdir,rm} from 'node:fs/promises';import {join} from 'node:path';
export function access(db,actor,id,action){return Boolean(db.prepare('SELECT 1 FROM documents WHERE id=?').get(id))}
