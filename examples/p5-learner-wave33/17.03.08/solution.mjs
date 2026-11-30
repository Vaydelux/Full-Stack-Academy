/** 17.03.08 Authenticated collaborative save. Reference solution, partial local acceptance only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=async(db,req,res)=>{if(req.headers.authorization!=='Bearer editor'){res.writeHead(401).end();return;}if(req.method!=='PUT'){res.writeHead(405).end();return;}const version=Number(req.headers['if-match']),text=(await body(req,1024)).toString();const x=db.prepare('UPDATE note SET body=?,version=version+1 WHERE id=? AND version=?').run(text,'n1',version);res.writeHead(x.changes?204:409).end();};
