/** 21.03.04 Read-only restore verification — local reference. */
import assert from 'node:assert/strict';
import {incidentDecision,capacity,boundaryViolations,dependencyCycle} from '../../p6-operations/labs.mjs';
import {envelope} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=(db,path)=>{db.exec("VACUUM INTO '"+path.replaceAll("'","''")+"'");return path;};
