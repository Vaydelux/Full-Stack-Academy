/** 22.02.05 Conditional ETag response — local reference. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {setTimeout as delay} from 'node:timers/promises';
import {safeLog,errorBudget,requestProfile} from '../../p6-operations/labs.mjs';
import {telemetry,traceContext} from '../../p6-runtime/telemetry.mjs';
import {retry,circuit} from '../../p6-runtime/resilience.mjs';
import {parent} from '../fixture.mjs';
export const solve=payload=>{const tag='"'+createHash('sha256').update(payload).digest('hex')+'"';return(req,res)=>{res.setHeader('etag',tag);if(req.headers['if-none-match']===tag){res.writeHead(304).end();return;}res.end(payload);};};
