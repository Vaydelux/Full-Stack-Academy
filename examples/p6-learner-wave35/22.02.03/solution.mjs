/** 22.02.03 Bounded asynchronous work pool — local reference. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {setTimeout as delay} from 'node:timers/promises';
import {safeLog,errorBudget,requestProfile} from '../../p6-operations/labs.mjs';
import {telemetry,traceContext} from '../../p6-runtime/telemetry.mjs';
import {retry,circuit} from '../../p6-runtime/resilience.mjs';
import {parent} from '../fixture.mjs';
export const solve=async(items,limit,work)=>{const queue=items.slice();await Promise.all(Array.from({length:limit},async()=>{while(queue.length)await work(queue.shift());}));};
