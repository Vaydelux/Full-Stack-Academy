/** 23.03.07 Ack-loss durable replay — local reference. */
import assert from 'node:assert/strict';
import {incidentDecision,capacity,boundaryViolations,dependencyCycle} from '../../p6-operations/labs.mjs';
import {envelope} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=f=>{assert.equal(f.child('after-commit').status,72);const committed=f.run(j=>({total:j.total('alpha'),pending:j.pending()}));assert.equal(f.child('normal').status,0);return {committed,final:f.run(j=>j.total('alpha'))};};
