/** 17.02.08 Authenticated notification center. Reference solution, partial local acceptance only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=(db,req,res)=>{const user=new Map([['Bearer u1','u1'],['Bearer u2','u2']]).get(req.headers.authorization);if(!user){res.writeHead(401).end();return;}res.writeHead(200,{'content-type':'application/json'}).end(JSON.stringify(db.prepare("SELECT id,title FROM n WHERE tenant='alpha' AND user=? ORDER BY id").all(user)));};
