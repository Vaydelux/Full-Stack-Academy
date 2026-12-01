/** 22.03.07 Relative regression budget — local reference. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {writeFileSync,chmodSync} from 'node:fs';
import {latencyReport,matrixGate,topologyPolicy} from '../../p6-quality/labs.mjs';
import {capacity,dependencyCycle} from '../../p6-operations/labs.mjs';
import {retry} from '../../p6-runtime/resilience.mjs';
export const solve=(baseline,next)=>Number.isFinite(baseline)&&baseline>0&&Number.isFinite(next)&&next>=0&&next<=baseline*1.1;
