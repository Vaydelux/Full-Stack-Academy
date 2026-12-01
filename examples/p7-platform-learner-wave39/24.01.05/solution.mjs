/** 24.01.05 Signing metadata — local reference; synthetic fixtures only. */
import assert from 'node:assert/strict';
import {randomBytes,createCipheriv,verify} from 'node:crypto';
import {resolve,relative,sep,isAbsolute} from 'node:path';
import {bridgeAllowed,desktopAllowed} from '../../p7-platforms/labs.mjs';
import {openDevice} from '../../p7-runtime/device.mjs';
export const solve=x=>/^[a-z][a-z0-9]*(\.[a-z][a-z0-9]*)+$/.test(x.bundleId)&&/^[A-Z0-9]{10}$/.test(x.teamId)&&x.signed===true;
