import {DatabaseSync} from 'node:sqlite';import {createHash,randomUUID,generateKeyPairSync,sign,verify} from 'node:crypto';import {readFile,writeFile,realpath,symlink,rm} from 'node:fs/promises';import {join,dirname} from 'node:path';
export function session(vault,publicState){return {login(token){publicState.set('refresh',token)},logout(){publicState.delete('loggedIn')}}}
