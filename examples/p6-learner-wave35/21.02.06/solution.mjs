/** 21.02.06 HTTP admission gate — local reference. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {setTimeout as delay} from 'node:timers/promises';
import {safeLog,errorBudget,requestProfile} from '../../p6-operations/labs.mjs';
import {telemetry,traceContext} from '../../p6-runtime/telemetry.mjs';
import {retry,circuit} from '../../p6-runtime/resilience.mjs';
import {parent} from '../fixture.mjs';
export const solve=limit=>{let active=0;return async(req,res)=>{if(active>=limit){res.writeHead(429).end();return;}active++;try{await delay(150);res.end('ok');}finally{active--;}};};
