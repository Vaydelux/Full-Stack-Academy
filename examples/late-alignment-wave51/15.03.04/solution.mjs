import {DatabaseSync,backup} from 'node:sqlite';
import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {writeFile,readFile,readdir,open} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
export function allowed(url,addresses,redirect=false){try{const u=new URL(url);return !redirect&&u.protocol==='https:'&&u.hostname==='assets.example.test'&&u.port===''&&!u.username&&!u.password&&addresses.length>0&&addresses.every(ip=>ip==='203.0.113.8')}catch{return false}}
