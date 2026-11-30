/** 17.03.04 Operation set merge. Reference solution, partial local acceptance only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=(a,b)=>{const m=new Map();for(const [id,value] of [...a,...b]){if(m.has(id))assert.equal(m.get(id),value,'conflicting operation identity');m.set(id,value);}return [...m].sort(([x],[y])=>x.localeCompare(y));};
