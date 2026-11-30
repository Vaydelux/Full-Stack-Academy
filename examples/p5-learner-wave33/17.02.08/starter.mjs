/** 17.02.08 Authenticated notification center. Deliberately incomplete, synthetic local exercise. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=(db,req,res)=>res.writeHead(200,{'content-type':'application/json'}).end(JSON.stringify(db.prepare('SELECT id,title FROM n').all()));
