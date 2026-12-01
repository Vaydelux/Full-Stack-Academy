import {DatabaseSync,backup} from 'node:sqlite';
import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {writeFile,readFile,readdir,open} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
export function change(db,actor,id,role){if(actor.role!=='admin'||!['member','viewer'].includes(role))return false;return Boolean(db.prepare('UPDATE members SET role=? WHERE tenant=? AND id=?').run(role,actor.tenant,id).changes)}
