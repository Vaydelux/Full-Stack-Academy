/** 26.03.05 Authenticated encryption. Disposable synthetic local exercise; partial reference only. */
import assert from 'node:assert/strict';
import {createHmac,timingSafeEqual,randomBytes,createCipheriv} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {validPoint,citedAnswer,entitlement} from '../../p7-platforms/labs.mjs';
import {admin,policy} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=(key,plain)=>{const iv=randomBytes(12),c=createCipheriv('aes-256-gcm',key,iv);return {iv,bytes:Buffer.concat([c.update(plain),c.final()]),tag:c.getAuthTag()};};
