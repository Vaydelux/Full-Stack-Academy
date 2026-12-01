import {DatabaseSync} from 'node:sqlite';import {createHash} from 'node:crypto';import {readFile,writeFile,rename,rm} from 'node:fs/promises';import {join} from 'node:path';import {execFileSync} from 'node:child_process';
export function reserve(repo,id,n){const stock=repo.get(id);if(n<=0||stock<n)return {ok:false};repo.set(id,stock-n);return {ok:true}}
