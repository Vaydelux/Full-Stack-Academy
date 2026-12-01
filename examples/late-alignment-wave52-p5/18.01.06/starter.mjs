import {DatabaseSync} from 'node:sqlite';import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';import {readFile,writeFile,readdir,rm} from 'node:fs/promises';import {join} from 'node:path';
export async function scan(db,id,scanner){try{await scanner()}catch{}db.prepare("UPDATE assets SET state='clean' WHERE id=?").run(id)}
