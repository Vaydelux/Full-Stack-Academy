import {DatabaseSync} from 'node:sqlite';import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';import {readFile,writeFile,readdir,rm} from 'node:fs/promises';import {join} from 'node:path';
export function apply(db,e){return db.prepare('UPDATE members SET active=?,rev=? WHERE id=?').run(e.active,e.rev,e.id).changes}
