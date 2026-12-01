/** 23.02.03 Transactional stock constraint — local reference. */
import assert from 'node:assert/strict';
import {incidentDecision,capacity,boundaryViolations,dependencyCycle} from '../../p6-operations/labs.mjs';
import {envelope} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=(db,first,second)=>{db.exec('BEGIN');try{db.prepare('UPDATE stock SET qty=?').run(first);db.prepare('UPDATE stock SET qty=?').run(second);db.exec('COMMIT');return true;}catch{db.exec('ROLLBACK');return false;}};
