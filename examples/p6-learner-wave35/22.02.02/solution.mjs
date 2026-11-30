/** 22.02.02 Real HTTP timing — local reference. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {setTimeout as delay} from 'node:timers/promises';
import {safeLog,errorBudget,requestProfile} from '../../p6-operations/labs.mjs';
import {telemetry,traceContext} from '../../p6-runtime/telemetry.mjs';
import {retry,circuit} from '../../p6-runtime/resilience.mjs';
import {parent} from '../fixture.mjs';
export const solve=async(request,n)=>{const rows=[];for(let i=0;i<n;i++){const start=performance.now(),r=await request('/');assert.equal(await r.text(),'ok');rows.push(performance.now()-start);}return rows;};
