/** 22.03.06 Cost ceiling decision — local reference. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {writeFileSync,chmodSync} from 'node:fs';
import {latencyReport,matrixGate,topologyPolicy} from '../../p6-quality/labs.mjs';
import {capacity,dependencyCycle} from '../../p6-operations/labs.mjs';
import {retry} from '../../p6-runtime/resilience.mjs';
export const solve=(x,cost,budget)=>{const c=capacity(x);return {required:c.required,cost:c.required*cost,feasible:c.feasible&&c.required*cost<=budget};};
