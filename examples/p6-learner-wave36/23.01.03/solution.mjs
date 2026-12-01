/** 23.01.03 Shared repository behavior — local reference. */
import assert from 'node:assert/strict';
import {incidentDecision,capacity,boundaryViolations,dependencyCycle} from '../../p6-operations/labs.mjs';
import {envelope} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=repo=>{assert.equal(repo.get('one')?.title,'own');assert.equal(repo.get('missing'),undefined);};
