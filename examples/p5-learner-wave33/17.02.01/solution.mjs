/** 17.02.01 Recipient notification uniqueness. Reference solution, partial local acceptance only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=(db,id,tenant,user,event)=>db.prepare('INSERT INTO notification VALUES(?,?,?,?) ON CONFLICT(tenant,user,event) DO NOTHING').run(id,tenant,user,event).changes;
