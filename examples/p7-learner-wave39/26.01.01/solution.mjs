/** 26.01.01 Verified assertion mapping. Disposable synthetic local exercise; partial reference only. */
import assert from 'node:assert/strict';
import {createHmac,timingSafeEqual,randomBytes,createCipheriv} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {validPoint,citedAnswer,entitlement} from '../../p7-platforms/labs.mjs';
import {admin,policy} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=x=>{assert.equal(x.verified,true);assert.equal(x.issuer,'https://idp.invalid');assert.equal(x.audience,'academy');assert.ok(typeof x.subject==='string'&&x.subject);return x.subject;};
