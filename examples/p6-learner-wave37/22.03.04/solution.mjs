/** 22.03.04 Round-robin loopback routing — local reference. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {writeFileSync,chmodSync} from 'node:fs';
import {latencyReport,matrixGate,topologyPolicy} from '../../p6-quality/labs.mjs';
import {capacity,dependencyCycle} from '../../p6-operations/labs.mjs';
import {retry} from '../../p6-runtime/resilience.mjs';
export const solve=ports=>{let i=0;return async(req,res)=>res.end(await(await ports[i++%ports.length].request('/')).text());};
