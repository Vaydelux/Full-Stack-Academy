/** 24.01.04 Lifecycle transition — local reference; synthetic fixtures only. */
import assert from 'node:assert/strict';
import {randomBytes,createCipheriv,verify} from 'node:crypto';
import {resolve,relative,sep,isAbsolute} from 'node:path';
import {bridgeAllowed,desktopAllowed} from '../../p7-platforms/labs.mjs';
import {openDevice} from '../../p7-runtime/device.mjs';
export const solve=(state,next)=>{const map={active:['inactive','background'],inactive:['active','background'],background:['active']};assert.ok(map[state]?.includes(next));return next;};
