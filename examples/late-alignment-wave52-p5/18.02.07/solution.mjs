import {DatabaseSync} from 'node:sqlite';import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';import {readFile,writeFile,readdir,rm} from 'node:fs/promises';import {join} from 'node:path';
export async function send(work,wait){for(let n=0;n<3;n++){if(await work())return 'sent';if(n<2)await wait(100*2**n)}return 'dead'}
