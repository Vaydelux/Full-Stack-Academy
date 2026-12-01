/** 23.03.02 Eventual consistency after reopen — local reference. */
import assert from 'node:assert/strict';
import {incidentDecision,capacity,boundaryViolations,dependencyCycle} from '../../p6-operations/labs.mjs';
import {envelope} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=f=>{const before=f.run(j=>({total:j.total('alpha'),pending:j.pending()}));assert.equal(f.child('normal').status,0);return {before,after:f.run(j=>({total:j.total('alpha'),pending:j.pending()}))};};
