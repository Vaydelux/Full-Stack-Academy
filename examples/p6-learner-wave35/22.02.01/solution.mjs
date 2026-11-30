/** 22.02.01 CPU and heap measurement — local reference. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {setTimeout as delay} from 'node:timers/promises';
import {safeLog,errorBudget,requestProfile} from '../../p6-operations/labs.mjs';
import {telemetry,traceContext} from '../../p6-runtime/telemetry.mjs';
import {retry,circuit} from '../../p6-runtime/resilience.mjs';
import {parent} from '../fixture.mjs';
export const solve=work=>{const before=process.cpuUsage(),heapBefore=process.memoryUsage().heapUsed,result=work();return {result,cpu:process.cpuUsage(before),heapBefore,heapAfter:process.memoryUsage().heapUsed};};
