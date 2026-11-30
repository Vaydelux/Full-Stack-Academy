/** 25.01.05 Analytics adapter validation. Disposable synthetic local exercise; partial reference only. */
import assert from 'node:assert/strict';
import {createHmac,timingSafeEqual,randomBytes,createCipheriv} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {validPoint,citedAnswer,entitlement} from '../../p7-platforms/labs.mjs';
import {admin,policy} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=async(adapter,rows)=>{assert.ok(rows.every(x=>typeof x.id==='string'));const n=await adapter.insert(rows);assert.equal(n,rows.length);return n;};
