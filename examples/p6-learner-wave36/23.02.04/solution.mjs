/** 23.02.04 Atomic domain event — local reference. */
import assert from 'node:assert/strict';
import {incidentDecision,capacity,boundaryViolations,dependencyCycle} from '../../p6-operations/labs.mjs';
import {envelope} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=(db,id,fail)=>{db.exec('BEGIN');try{db.prepare('INSERT INTO orders VALUES(?)').run(id);if(fail)throw Error('failure');db.prepare('INSERT INTO events VALUES(?)').run(id);db.exec('COMMIT');return true;}catch{db.exec('ROLLBACK');return false;}};
