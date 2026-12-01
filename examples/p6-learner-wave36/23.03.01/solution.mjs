/** 23.03.01 Durable command versus effect — local reference. */
import assert from 'node:assert/strict';
import {incidentDecision,capacity,boundaryViolations,dependencyCycle} from '../../p6-operations/labs.mjs';
import {envelope} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=(j,tenant,id,amount)=>j.enqueue(tenant,id,amount);
