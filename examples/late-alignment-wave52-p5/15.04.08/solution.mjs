import {DatabaseSync} from 'node:sqlite';import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';import {readFile,writeFile,readdir,rm} from 'node:fs/promises';import {join} from 'node:path';
export function release(rows,sha){return ['security','runtime','review'].every(k=>rows.filter(x=>x.kind===k&&x.sha===sha&&x.ok&&x.owner).length===1)}
