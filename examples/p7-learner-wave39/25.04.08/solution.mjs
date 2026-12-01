/** 25.04.08 Durable media job claim. Disposable synthetic local exercise; partial reference only. */
import assert from 'node:assert/strict';
import {createHmac,timingSafeEqual,randomBytes,createCipheriv} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {validPoint,citedAnswer,entitlement} from '../../p7-platforms/labs.mjs';
import {admin,policy} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=(db,id,until)=>db.prepare("UPDATE jobs SET status='running',attempts=attempts+1,lease_until=? WHERE id=? AND status='pending'").run(until,id).changes;
