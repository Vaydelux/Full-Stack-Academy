/** 17.03.08 Authenticated collaborative save. Deliberately incomplete, synthetic local exercise. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=async(db,req,res)=>{const text=(await body(req)).toString();db.prepare("UPDATE note SET body=?,version=version+1 WHERE id='n1'").run(text);res.writeHead(204).end();};
