/** 21.03.03 Retention and safe projection — local reference. */
import assert from 'node:assert/strict';
import {incidentDecision,capacity,boundaryViolations,dependencyCycle} from '../../p6-operations/labs.mjs';
import {envelope} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=(db,cutoff)=>{db.prepare('DELETE FROM logs WHERE created<?').run(cutoff);return db.prepare('SELECT route,actor FROM logs ORDER BY id').all().map(x=>({...x}));};
