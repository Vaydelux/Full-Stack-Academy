import {DatabaseSync,backup} from 'node:sqlite';
import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {writeFile,readFile,readdir,open} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
export function route(raw,actor){try{const u=new URL(raw);if(!actor||u.protocol!=='academy:'||u.hostname!=='task'||u.searchParams.get('tenant')!==actor.tenant||!/^\/[a-z0-9]+$/.test(u.pathname))return null;return '/tasks'+u.pathname}catch{return null}}
