import {DatabaseSync} from 'node:sqlite';import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';import {readFile,writeFile,readdir,rm} from 'node:fs/promises';import {join} from 'node:path';
export function receive(db,body,mac,key){const e=JSON.parse(body);db.prepare('INSERT OR IGNORE INTO inbox VALUES(?,?)').run(e.id,e.type);return 'accepted'}
