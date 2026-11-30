/** 23.02.02 Versioned HTTP module projection — local reference. */
import assert from 'node:assert/strict';
import {incidentDecision,capacity,boundaryViolations,dependencyCycle} from '../../p6-operations/labs.mjs';
import {envelope} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=async request=>{const r=await request('/');assert.equal(r.status,200);const x=await r.json();assert.equal(x.version,1);assert.equal(typeof x.id,'string');return {id:x.id,version:x.version};};
