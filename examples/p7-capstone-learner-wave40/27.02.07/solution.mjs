/** 27.02.07 HTTP request validation; local reference; synthetic fixtures only. */
import assert from 'node:assert/strict';
import {createHmac,timingSafeEqual,createHash} from 'node:crypto';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {webAcceptance,apiAcceptance,productionAcceptance,defenseAcceptance} from '../../p7-platforms/labs.mjs';
import {boundaryViolations,dependencyCycle,safeLog} from '../../p6-operations/labs.mjs';
import {matrixGate,releaseDecision,topologyPolicy,latencyReport} from '../../p6-quality/labs.mjs';
export const solve=async(req,res)=>{if(req.headers.authorization!=='Bearer fixture'){res.writeHead(401).end();return;}try{const x=JSON.parse(await body(req,1024));assert.ok(typeof x.title==='string'&&x.title.trim()&&x.title.length<=120&&Object.keys(x).length===1);res.writeHead(201).end();}catch{res.writeHead(400).end();}};
