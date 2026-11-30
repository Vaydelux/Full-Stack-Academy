/** 27.03.01 Keyset task page; intentionally incomplete; synthetic fixtures only. */
import assert from 'node:assert/strict';
import {createHmac,timingSafeEqual,createHash} from 'node:crypto';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {webAcceptance,apiAcceptance,productionAcceptance,defenseAcceptance} from '../../p7-platforms/labs.mjs';
import {boundaryViolations,dependencyCycle,safeLog} from '../../p6-operations/labs.mjs';
import {matrixGate,releaseDecision,topologyPolicy,latencyReport} from '../../p6-quality/labs.mjs';
export const solve=(db,tenant,created,id)=>db.prepare('SELECT id FROM task ORDER BY created DESC,id LIMIT 2').all().map(x=>x.id);
