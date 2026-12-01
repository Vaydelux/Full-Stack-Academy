/** 21.02.08 Fault and recovery observations — local reference. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {setTimeout as delay} from 'node:timers/promises';
import {safeLog,errorBudget,requestProfile} from '../../p6-operations/labs.mjs';
import {telemetry,traceContext} from '../../p6-runtime/telemetry.mjs';
import {retry,circuit} from '../../p6-runtime/resilience.mjs';
import {parent} from '../fixture.mjs';
export const solve=async(f,restore,advance)=>{const statuses=[];for(let i=0;i<2;i++)statuses.push((await f.req('/work')).status);restore();statuses.push((await f.req('/work')).status);advance();statuses.push((await f.req('/work')).status);return statuses;};
