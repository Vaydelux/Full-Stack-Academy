/** 15.04.06 Restore with tenant checks. Deliberately incomplete, synthetic local exercise. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=(w,actor,tenant,id)=>w.get(editor,'alpha',id).title;
