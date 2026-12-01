import {DatabaseSync,backup} from 'node:sqlite';
import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {writeFile,readFile,readdir,open} from 'node:fs/promises';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
export function run(env){return execFileSync(process.execPath,['-e','process.stdout.write(process.env.DEPLOY_MARKER??"absent")'],{encoding:'utf8',env:{PATH:env.PATH}})}
