import {DatabaseSync} from 'node:sqlite';import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';import {readFile,writeFile,readdir,rm} from 'node:fs/promises';import {join} from 'node:path';
export function allowed(scope,target,now){return scope.targets.includes(target)&&now<scope.ends&&!scope.stopped&&scope.operations.includes('read-only')}
