/** 23.01.04 Domain rule before persistence — local reference. */
import assert from 'node:assert/strict';
import {incidentDecision,capacity,boundaryViolations,dependencyCycle} from '../../p6-operations/labs.mjs';
import {envelope} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=(amount,port)=>{assert.ok(Number.isSafeInteger(amount)&&amount>0);return port.persist(amount);};
