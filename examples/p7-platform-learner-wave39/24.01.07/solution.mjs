/** 24.01.07 Encrypted local token — local reference; synthetic fixtures only. */
import assert from 'node:assert/strict';
import {randomBytes,createCipheriv,verify} from 'node:crypto';
import {resolve,relative,sep,isAbsolute} from 'node:path';
import {bridgeAllowed,desktopAllowed} from '../../p7-platforms/labs.mjs';
import {openDevice} from '../../p7-runtime/device.mjs';
export const solve=(db,key,token)=>{const iv=randomBytes(12),c=createCipheriv('aes-256-gcm',key,iv),bytes=Buffer.concat([c.update(token,'utf8'),c.final()]);db.prepare('INSERT INTO tokens VALUES(?,?,?)').run(iv,bytes,c.getAuthTag());};
