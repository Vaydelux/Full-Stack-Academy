/** 26.02.08 Signed plan replay. Disposable synthetic local exercise; partial reference only. */
import assert from 'node:assert/strict';
import {createHmac,timingSafeEqual,randomBytes,createCipheriv} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {validPoint,citedAnswer,entitlement} from '../../p7-platforms/labs.mjs';
import {admin,policy} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=(w,key,bytes,sig)=>{assert.ok(Buffer.isBuffer(sig)&&sig.length===32&&timingSafeEqual(createHmac('sha256',key).update(bytes).digest(),sig));return w.plan('alpha',JSON.parse(bytes));};
