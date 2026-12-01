/** 21.03.06 Postmortem completeness — local reference. */
import assert from 'node:assert/strict';
import {incidentDecision,capacity,boundaryViolations,dependencyCycle} from '../../p6-operations/labs.mjs';
import {envelope} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=(db,x)=>{const keys=['id','impact','timeline','cause','action','owner'];assert.ok(keys.every(k=>typeof x[k]==='string'&&x[k].trim()));db.prepare('INSERT INTO postmortem VALUES(?,?,?,?,?,?)').run(...keys.map(k=>x[k]));};
