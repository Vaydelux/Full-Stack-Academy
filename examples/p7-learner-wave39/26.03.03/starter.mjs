/** 26.03.03 Consent revocation. Disposable synthetic local exercise; intentionally incomplete. */
import assert from 'node:assert/strict';
import {createHmac,timingSafeEqual,randomBytes,createCipheriv} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {validPoint,citedAnswer,entitlement} from '../../p7-platforms/labs.mjs';
import {admin,policy} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=(db,tenant,user,purpose,granted,updated)=>db.prepare('INSERT OR REPLACE INTO consent VALUES(?,?,?,?,?)').run(tenant,user,purpose,granted,updated).changes;
