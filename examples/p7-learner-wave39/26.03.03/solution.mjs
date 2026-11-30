/** 26.03.03 Consent revocation. Disposable synthetic local exercise; partial reference only. */
import assert from 'node:assert/strict';
import {createHmac,timingSafeEqual,randomBytes,createCipheriv} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {validPoint,citedAnswer,entitlement} from '../../p7-platforms/labs.mjs';
import {admin,policy} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=(db,tenant,user,purpose,granted,updated)=>db.prepare('INSERT INTO consent VALUES(?,?,?,?,?) ON CONFLICT(tenant,user,purpose) DO UPDATE SET granted=excluded.granted,updated=excluded.updated WHERE excluded.updated>consent.updated').run(tenant,user,purpose,granted,updated).changes;
