import {DatabaseSync} from 'node:sqlite';import {createHash} from 'node:crypto';import {readFile,writeFile,rename,rm} from 'node:fs/promises';import {join} from 'node:path';import {execFileSync} from 'node:child_process';
export function resolve(cache,now,origin){if(cache.until>now)return cache.ip;cache.ip=origin;cache.until=now+60;return cache.ip}
