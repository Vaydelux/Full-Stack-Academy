/** 24.02.04 Tenant keyset sync — incomplete starter; synthetic fixtures only. */
import assert from 'node:assert/strict';
import {randomBytes,createCipheriv,verify} from 'node:crypto';
import {resolve,relative,sep,isAbsolute} from 'node:path';
import {bridgeAllowed,desktopAllowed} from '../../p7-platforms/labs.mjs';
import {openDevice} from '../../p7-runtime/device.mjs';
export const solve=(db,tenant,cursor)=>db.prepare('SELECT seq FROM changes WHERE seq>? ORDER BY seq LIMIT 2').all(cursor).map(x=>x.seq);
