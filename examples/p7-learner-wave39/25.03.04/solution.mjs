/** 25.03.04 Map DTO validation. Disposable synthetic local exercise; partial reference only. */
import assert from 'node:assert/strict';
import {createHmac,timingSafeEqual,randomBytes,createCipheriv} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {validPoint,citedAnswer,entitlement} from '../../p7-platforms/labs.mjs';
import {admin,policy} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=x=>validPoint(x.center)&&Number.isInteger(x.zoom)&&x.zoom>=1&&x.zoom<=20&&Array.isArray(x.markers)&&x.markers.every(validPoint);
