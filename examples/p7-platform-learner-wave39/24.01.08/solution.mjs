/** 24.01.08 Native release evidence — local reference; synthetic fixtures only. */
import assert from 'node:assert/strict';
import {randomBytes,createCipheriv,verify} from 'node:crypto';
import {resolve,relative,sep,isAbsolute} from 'node:path';
import {bridgeAllowed,desktopAllowed} from '../../p7-platforms/labs.mjs';
import {openDevice} from '../../p7-runtime/device.mjs';
export const solve=x=>/^[a-f0-9]{64}$/.test(x.apkSha256??'')&&['signatureVerified','deviceSmoke','nativeBuildVerified'].every(k=>x[k]===true);
