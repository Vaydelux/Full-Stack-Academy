/** 24.01.03 Narrow plugin call — local reference; synthetic fixtures only. */
import assert from 'node:assert/strict';
import {randomBytes,createCipheriv,verify} from 'node:crypto';
import {resolve,relative,sep,isAbsolute} from 'node:path';
import {bridgeAllowed,desktopAllowed} from '../../p7-platforms/labs.mjs';
import {openDevice} from '../../p7-runtime/device.mjs';
export const solve=(name,args,plugins)=>{assert.ok(['camera','share'].includes(name)&&Object.hasOwn(plugins,name)&&args&&typeof args==='object'&&!Array.isArray(args));return plugins[name](args);};
