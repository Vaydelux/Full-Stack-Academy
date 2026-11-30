/** 17.03.06 Three-way conflict detection. Reference solution, partial local acceptance only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=(base,local,remote)=>local===base?{value:remote,conflict:false}:remote===base||local===remote?{value:local,conflict:false}:{value:null,conflict:true};
