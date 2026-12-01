/** 24.04.04 Trusted deep link — incomplete starter; synthetic fixtures only. */
import assert from 'node:assert/strict';
import {randomBytes,createCipheriv,verify} from 'node:crypto';
import {resolve,relative,sep,isAbsolute} from 'node:path';
import {bridgeAllowed,desktopAllowed} from '../../p7-platforms/labs.mjs';
import {openDevice} from '../../p7-runtime/device.mjs';
export const solve=raw=>{const u=new URL(raw);return {path:u.pathname,id:u.searchParams.get('id')};};
