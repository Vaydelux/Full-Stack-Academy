/** 27.01.03 Public and private route boundary; local reference; synthetic fixtures only. */
import assert from 'node:assert/strict';
import {createHmac,timingSafeEqual,createHash} from 'node:crypto';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {webAcceptance,apiAcceptance,productionAcceptance,defenseAcceptance} from '../../p7-platforms/labs.mjs';
import {boundaryViolations,dependencyCycle,safeLog} from '../../p6-operations/labs.mjs';
import {matrixGate,releaseDecision,topologyPolicy,latencyReport} from '../../p6-quality/labs.mjs';
export const solve=routes=>{assert.equal(new Set(routes).size,routes.length);return {public:routes.filter(x=>!/^\/workspace(?:\/|$)/.test(x)),private:routes.filter(x=>/^\/workspace(?:\/|$)/.test(x))};};
