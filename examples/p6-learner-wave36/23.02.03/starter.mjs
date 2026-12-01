/** 23.02.03 Transactional stock constraint — intentionally incomplete. */
import assert from 'node:assert/strict';
import {incidentDecision,capacity,boundaryViolations,dependencyCycle} from '../../p6-operations/labs.mjs';
import {envelope} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=(db,first,second)=>{db.prepare('UPDATE stock SET qty=?').run(first);try{db.prepare('UPDATE stock SET qty=?').run(second);}catch{return false;}return true;};
