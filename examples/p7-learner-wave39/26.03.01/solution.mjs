/** 26.03.01 Data inventory. Disposable synthetic local exercise; partial reference only. */
import assert from 'node:assert/strict';
import {createHmac,timingSafeEqual,randomBytes,createCipheriv} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {validPoint,citedAnswer,entitlement} from '../../p7-platforms/labs.mjs';
import {admin,policy} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=(db,x)=>{assert.ok(['id','category','purpose','system','owner'].every(k=>typeof x[k]==='string'&&x[k].trim()));assert.ok(Number.isInteger(x.days)&&x.days>0);db.prepare('INSERT INTO inventory VALUES(?,?,?,?,?,?)').run(x.id,x.category,x.purpose,x.system,x.owner,x.days);};
