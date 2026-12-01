import {DatabaseSync} from 'node:sqlite';import {createHash,randomUUID,generateKeyPairSync,sign,verify} from 'node:crypto';import {readFile,writeFile,realpath,symlink,rm} from 'node:fs/promises';import {join,dirname} from 'node:path';
export function verifyClaims(claims,receipts){return claims.every(c=>receipts.some(r=>r.id===c.receipt&&r.status==='passed'&&r.scope===c.scope))}
