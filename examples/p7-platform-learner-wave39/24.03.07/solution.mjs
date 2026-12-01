/** 24.03.07 Signed artifact policy — local reference; synthetic fixtures only. */
import assert from 'node:assert/strict';
import {randomBytes,createCipheriv,verify} from 'node:crypto';
import {resolve,relative,sep,isAbsolute} from 'node:path';
import {bridgeAllowed,desktopAllowed} from '../../p7-platforms/labs.mjs';
import {openDevice} from '../../p7-runtime/device.mjs';
export const solve=x=>/^[a-f0-9]{64}$/.test(x.sha256)&&x.signatureVerified===true&&['linux-x64','win-x64','darwin-arm64'].includes(x.os);
