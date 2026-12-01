/** 27.02.05 Synthetic signed claims; local reference; synthetic fixtures only. */
import assert from 'node:assert/strict';
import {createHmac,timingSafeEqual,createHash} from 'node:crypto';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {webAcceptance,apiAcceptance,productionAcceptance,defenseAcceptance} from '../../p7-platforms/labs.mjs';
import {boundaryViolations,dependencyCycle,safeLog} from '../../p6-operations/labs.mjs';
import {matrixGate,releaseDecision,topologyPolicy,latencyReport} from '../../p6-quality/labs.mjs';
export const solve=(key,bytes,sig,now)=>{if(!Buffer.isBuffer(sig)||sig.length!==32||!timingSafeEqual(createHmac('sha256',key).update(bytes).digest(),sig))return false;try{const c=JSON.parse(bytes);return c.iss==='https://fixture.invalid'&&c.aud==='academy'&&typeof c.sub==='string'&&Number.isSafeInteger(c.exp)&&c.exp>now;}catch{return false;}};
