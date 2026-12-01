/** 23.03.08 Crash/replay tenant isolation — local reference. */
import assert from 'node:assert/strict';
import {incidentDecision,capacity,boundaryViolations,dependencyCycle} from '../../p6-operations/labs.mjs';
import {envelope} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=f=>{for(const [mode,status] of [['before-commit',71],['after-commit',72],['normal',0],['normal',0]])assert.equal(f.child(mode).status,status);return f.run(j=>({pending:j.pending(),alpha:j.total('alpha'),beta:j.total('beta')}));};
