/** 25.01.08 Tenant dashboard. Disposable synthetic local exercise; partial reference only. */
import assert from 'node:assert/strict';
import {createHmac,timingSafeEqual,randomBytes,createCipheriv} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {validPoint,citedAnswer,entitlement} from '../../p7-platforms/labs.mjs';
import {admin,policy} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=(db,req,res)=>{const tenant=new Map([['Bearer alpha','alpha'],['Bearer beta','beta']]).get(req.headers.authorization);if(!tenant){res.writeHead(401).end();return;}res.setHeader('content-type','application/json');res.end(JSON.stringify(db.prepare('SELECT count FROM daily WHERE tenant=?').get(tenant)));};
