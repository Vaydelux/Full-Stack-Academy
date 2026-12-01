/** 21.03.06 Postmortem completeness — intentionally incomplete. */
import assert from 'node:assert/strict';
import {incidentDecision,capacity,boundaryViolations,dependencyCycle} from '../../p6-operations/labs.mjs';
import {envelope} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=(db,x)=>db.prepare('INSERT INTO postmortem VALUES(?,?,?,?,?,?)').run(x.id,x.impact,x.timeline,x.cause,x.action,x.owner??'');
