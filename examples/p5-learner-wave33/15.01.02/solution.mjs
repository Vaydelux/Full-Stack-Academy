/** 15.01.02 Authentication and authorization. Reference solution, partial local acceptance only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=async (f,who)=>[(await f.client(who)('/documents/doc')).status,(await f.client(who)('/sync','POST',op('two','change',1))).status];
