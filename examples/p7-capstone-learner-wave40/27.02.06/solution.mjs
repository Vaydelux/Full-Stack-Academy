/** 27.02.06 Membership-bound mutation; local reference; synthetic fixtures only. */
import assert from 'node:assert/strict';
import {createHmac,timingSafeEqual,createHash} from 'node:crypto';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {webAcceptance,apiAcceptance,productionAcceptance,defenseAcceptance} from '../../p7-platforms/labs.mjs';
import {boundaryViolations,dependencyCycle,safeLog} from '../../p6-operations/labs.mjs';
import {matrixGate,releaseDecision,topologyPolicy,latencyReport} from '../../p6-quality/labs.mjs';
export const solve=(db,tenant,user,id)=>db.prepare("UPDATE task SET title='changed' WHERE id=? AND tenant=? AND EXISTS(SELECT 1 FROM membership WHERE tenant=task.tenant AND user=? AND role IN('editor','admin'))").run(id,tenant,user).changes;
