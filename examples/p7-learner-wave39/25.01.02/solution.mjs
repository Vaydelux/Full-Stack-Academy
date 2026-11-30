/** 25.01.02 Atomic daily aggregation. Disposable synthetic local exercise; partial reference only. */
import assert from 'node:assert/strict';
import {createHmac,timingSafeEqual,randomBytes,createCipheriv} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {validPoint,citedAnswer,entitlement} from '../../p7-platforms/labs.mjs';
import {admin,policy} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=db=>{db.exec('BEGIN');try{db.exec('DELETE FROM daily; INSERT INTO daily SELECT day,tenant,sum(amount) FROM sales GROUP BY day,tenant');db.exec('COMMIT');}catch(e){db.exec('ROLLBACK');throw e;}};
