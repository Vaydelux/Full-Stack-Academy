import {DatabaseSync} from 'node:sqlite';import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';import {readFile,writeFile,readdir,rm} from 'node:fs/promises';import {join} from 'node:path';
export function sync(db,draft){db.prepare('UPDATE docs SET body=?,rev=rev+1 WHERE id=?').run(draft.body,draft.id);return {status:'saved'}}
