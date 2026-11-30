/** 21.01.03 Cumulative histogram — intentionally incomplete. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {setTimeout as delay} from 'node:timers/promises';
import {safeLog,errorBudget,requestProfile} from '../../p6-operations/labs.mjs';
import {telemetry,traceContext} from '../../p6-runtime/telemetry.mjs';
import {retry,circuit} from '../../p6-runtime/resilience.mjs';
import {parent} from '../fixture.mjs';
export const solve=samples=>{const m=telemetry();m.observe({route:'/work',status:200,ms:samples.at(-1),trace:traceContext(parent)});return m.metrics();};
