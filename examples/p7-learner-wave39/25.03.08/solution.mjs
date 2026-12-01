/** 25.03.08 Authorized map endpoint. Disposable synthetic local exercise; partial reference only. */
import assert from 'node:assert/strict';
import {createHmac,timingSafeEqual,randomBytes,createCipheriv} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {validPoint,citedAnswer,entitlement} from '../../p7-platforms/labs.mjs';
import {admin,policy} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=(db,req,res)=>{const tenant=new Map([['Bearer alpha','alpha'],['Bearer beta','beta']]).get(req.headers.authorization);if(!tenant){res.writeHead(401).end();return;}const u=new URL(req.url,'http://local'),lat=Number(u.searchParams.get('lat'));if(!u.searchParams.has('lat')||!Number.isFinite(lat)||Math.abs(lat)>90){res.writeHead(400).end();return;}res.setHeader('content-type','application/json');res.end(JSON.stringify(db.prepare('SELECT id FROM place WHERE tenant=? AND lat BETWEEN ? AND ?').all(tenant,lat-.2,lat+.2)));};
