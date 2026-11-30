/** 23.03.03 Recover before-commit crash — local reference. */
import assert from 'node:assert/strict';
import {incidentDecision,capacity,boundaryViolations,dependencyCycle} from '../../p6-operations/labs.mjs';
import {envelope} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=f=>{assert.equal(f.child('before-commit').status,71);const afterCrash=f.run(j=>({pending:j.pending(),total:j.total('alpha')}));assert.equal(f.child('normal').status,0);return {afterCrash,final:f.run(j=>j.total('alpha'))};};
