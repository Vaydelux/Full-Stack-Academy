/** 21.03.01 Persist incident severity — local reference. */
import assert from 'node:assert/strict';
import {incidentDecision,capacity,boundaryViolations,dependencyCycle} from '../../p6-operations/labs.mjs';
import {envelope} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=(db,x)=>{const d=incidentDecision(x);db.prepare('INSERT INTO incident VALUES(?,?,?)').run(x.id,d.severity,Number(d.escalate));return d;};
