/** 24.04.05 Package and heap budget — local reference; synthetic fixtures only. */
import assert from 'node:assert/strict';
import {randomBytes,createCipheriv,verify} from 'node:crypto';
import {resolve,relative,sep,isAbsolute} from 'node:path';
import {bridgeAllowed,desktopAllowed} from '../../p7-platforms/labs.mjs';
import {openDevice} from '../../p7-runtime/device.mjs';
export const solve=(x,b)=>['packageBytes','heapBytes'].every(k=>Number.isSafeInteger(x[k])&&x[k]>=0&&x[k]<=b[k]);
