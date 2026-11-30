/** 20.03.08 Smoke-triggered rollback — local reference. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {writeFileSync,chmodSync} from 'node:fs';
import {latencyReport,matrixGate,topologyPolicy} from '../../p6-quality/labs.mjs';
import {capacity,dependencyCycle} from '../../p6-operations/labs.mjs';
import {retry} from '../../p6-runtime/resilience.mjs';
export const solve=async(request,switchTo)=>{switchTo('candidate');const r=await request('/');if(!r.ok)switchTo('stable');return (await request('/')).text();};
