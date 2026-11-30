/** 21.03.02 Owned runbook retrieval — local reference. */
import assert from 'node:assert/strict';
import {incidentDecision,capacity,boundaryViolations,dependencyCycle} from '../../p6-operations/labs.mjs';
import {envelope} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=(db,service,signal)=>db.prepare('SELECT owner,action FROM runbook WHERE service=? AND signal=? AND owner IS NOT NULL AND action IS NOT NULL').get(service,signal)??null;
