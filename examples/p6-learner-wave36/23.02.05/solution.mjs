/** 23.02.05 Narrow repository — local reference. */
import assert from 'node:assert/strict';
import {incidentDecision,capacity,boundaryViolations,dependencyCycle} from '../../p6-operations/labs.mjs';
import {envelope} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=db=>({exists:id=>!!db.prepare('SELECT id FROM items WHERE id=?').get(id)});
