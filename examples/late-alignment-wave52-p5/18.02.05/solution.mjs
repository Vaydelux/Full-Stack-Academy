import {DatabaseSync} from 'node:sqlite';import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';import {readFile,writeFile,readdir,rm} from 'node:fs/promises';import {join} from 'node:path';
export function gate(x){return x.from===x.approvedDomain&&x.dmarc&&x.spfPolicy!=='all'&&((x.spfPass&&x.spfDomain===x.from)||(x.dkimPass&&x.dkimDomain===x.from))}
