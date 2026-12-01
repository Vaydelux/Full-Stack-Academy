/** 25.02.05 Bounded chunk overlap. Disposable synthetic local exercise; partial reference only. */
import assert from 'node:assert/strict';
import {createHmac,timingSafeEqual,randomBytes,createCipheriv} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {validPoint,citedAnswer,entitlement} from '../../p7-platforms/labs.mjs';
import {admin,policy} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=(s,size,overlap)=>{assert.ok(Number.isSafeInteger(size)&&Number.isSafeInteger(overlap)&&size>overlap&&overlap>=0);const a=[];for(let i=0;i<s.length;i+=size-overlap)a.push(s.slice(i,i+size));return a;};
