/** 19.04.01 Bounded concurrent request workload — local reference. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {writeFileSync,chmodSync} from 'node:fs';
import {latencyReport,matrixGate,topologyPolicy} from '../../p6-quality/labs.mjs';
import {capacity,dependencyCycle} from '../../p6-operations/labs.mjs';
import {retry} from '../../p6-runtime/resilience.mjs';
export const solve=async(request,n,limit)=>{const rows=[];let next=0;await Promise.all(Array.from({length:limit},async()=>{while(next<n){next++;rows.push((await request('/')).status);}}));return rows;};
