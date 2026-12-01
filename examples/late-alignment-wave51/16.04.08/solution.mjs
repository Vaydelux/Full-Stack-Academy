import {DatabaseSync,backup} from 'node:sqlite';
import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {writeFile,readFile,readdir,open} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
export function redrive(db,id){return db.prepare("UPDATE events SET state='queued' WHERE id=? AND state='dead'").run(id).changes}export function finish(db,id){return db.prepare("UPDATE events SET state='done' WHERE id=? AND state='queued'").run(id).changes}
