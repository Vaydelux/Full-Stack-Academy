/** 19.04.05 Fault observation rate — local reference. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {writeFileSync,chmodSync} from 'node:fs';
import {latencyReport,matrixGate,topologyPolicy} from '../../p6-quality/labs.mjs';
import {capacity,dependencyCycle} from '../../p6-operations/labs.mjs';
import {retry} from '../../p6-runtime/resilience.mjs';
export const solve=async(request,n)=>{let failed=0;for(let i=0;i<n;i++)if(!(await request('/')).ok)failed++;return {failed,rate:failed/n};};
