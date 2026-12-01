/** 22.03.02 Two-tier cache population — local reference. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {writeFileSync,chmodSync} from 'node:fs';
import {latencyReport,matrixGate,topologyPolicy} from '../../p6-quality/labs.mjs';
import {capacity,dependencyCycle} from '../../p6-operations/labs.mjs';
import {retry} from '../../p6-runtime/resilience.mjs';
export const solve=(l1,l2,key)=>{if(l1.has(key))return l1.get(key);if(l2.has(key)){const x=l2.get(key);l1.set(key,x);return x;}return null;};
