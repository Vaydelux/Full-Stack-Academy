/** 24.01.07 Encrypted local token — incomplete starter; synthetic fixtures only. */
import assert from 'node:assert/strict';
import {randomBytes,createCipheriv,verify} from 'node:crypto';
import {resolve,relative,sep,isAbsolute} from 'node:path';
import {bridgeAllowed,desktopAllowed} from '../../p7-platforms/labs.mjs';
import {openDevice} from '../../p7-runtime/device.mjs';
export const solve=(db,key,token)=>db.prepare('INSERT INTO tokens VALUES(?,?,?)').run(Buffer.alloc(12),Buffer.from(token),Buffer.alloc(16));
