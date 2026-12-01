/** 20.02.05 Lock integrity inventory — local reference. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {writeFileSync,chmodSync} from 'node:fs';
import {latencyReport,matrixGate,topologyPolicy} from '../../p6-quality/labs.mjs';
import {capacity,dependencyCycle} from '../../p6-operations/labs.mjs';
import {retry} from '../../p6-runtime/resilience.mjs';
export const solve=lock=>{assert.ok(lock.lockfileVersion>=2);const rows=Object.values(lock.packages).filter(x=>x.resolved?.startsWith('https://registry.npmjs.org/'));return rows.length>0&&rows.every(x=>/^sha(1|512)-[A-Za-z0-9+/]+={0,2}$/.test(x.integrity??''));};
