/** 22.02.07 Bounded batch query — local reference. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {setTimeout as delay} from 'node:timers/promises';
import {safeLog,errorBudget,requestProfile} from '../../p6-operations/labs.mjs';
import {telemetry,traceContext} from '../../p6-runtime/telemetry.mjs';
import {retry,circuit} from '../../p6-runtime/resilience.mjs';
import {parent} from '../fixture.mjs';
export const solve=(db,ids)=>{assert.ok(ids.length>=1&&ids.length<=25);return db.prepare('SELECT * FROM item WHERE id IN ('+ids.map(()=>'?').join(',')+') ORDER BY id').all(...ids);};
