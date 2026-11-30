/** 21.03.08 Incident recovery observation — local reference. */
import assert from 'node:assert/strict';
import {incidentDecision,capacity,boundaryViolations,dependencyCycle} from '../../p6-operations/labs.mjs';
import {envelope} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=async(request,down,up)=>{const out=[(await request('/')).status];down();out.push((await request('/')).status);up();out.push((await request('/')).status);return out;};
