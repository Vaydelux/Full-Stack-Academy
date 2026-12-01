/** 25.03.06 Scoped geofence match. Disposable synthetic local exercise; partial reference only. */
import assert from 'node:assert/strict';
import {createHmac,timingSafeEqual,randomBytes,createCipheriv} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {validPoint,citedAnswer,entitlement} from '../../p7-platforms/labs.mjs';
import {admin,policy} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=(db,tenant,lat,lon)=>db.prepare('SELECT id FROM fence WHERE tenant=? AND ? BETWEEN min_lat AND max_lat AND ? BETWEEN min_lon AND max_lon').all(tenant,lat,lon).map(x=>x.id);
