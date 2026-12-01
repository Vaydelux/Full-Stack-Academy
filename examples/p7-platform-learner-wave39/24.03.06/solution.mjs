/** 24.03.06 Local persisted edit — local reference; synthetic fixtures only. */
import assert from 'node:assert/strict';
import {randomBytes,createCipheriv,verify} from 'node:crypto';
import {resolve,relative,sep,isAbsolute} from 'node:path';
import {bridgeAllowed,desktopAllowed} from '../../p7-platforms/labs.mjs';
import {openDevice} from '../../p7-runtime/device.mjs';
export const solve=(db,id,body,updated)=>db.prepare('UPDATE note SET body=?,updated=? WHERE id=? AND updated<?').run(body,updated,id,updated).changes;
