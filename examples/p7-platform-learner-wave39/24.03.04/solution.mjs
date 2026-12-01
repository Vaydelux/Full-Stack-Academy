/** 24.03.04 Contained file path — local reference; synthetic fixtures only. */
import assert from 'node:assert/strict';
import {randomBytes,createCipheriv,verify} from 'node:crypto';
import {resolve,relative,sep,isAbsolute} from 'node:path';
import {bridgeAllowed,desktopAllowed} from '../../p7-platforms/labs.mjs';
import {openDevice} from '../../p7-runtime/device.mjs';
export const solve=(root,p)=>{assert.ok(!isAbsolute(p));const target=resolve(root,p),rel=relative(root,target);assert.ok(rel&&rel!=='..'&&!rel.startsWith('..'+sep));return target;};
