import {DatabaseSync} from 'node:sqlite';import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';import {readFile,writeFile,readdir,rm} from 'node:fs/promises';import {join} from 'node:path';
export async function read(db,dir,actor,id){const x=db.prepare('SELECT path FROM assets WHERE id=?').get(id);return x?await readFile(join(dir,x.path),'utf8'):null}
