/** 27.03.02 Bounded PDF upload; local reference; synthetic fixtures only. */
import assert from 'node:assert/strict';
import {createHmac,timingSafeEqual,createHash} from 'node:crypto';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {webAcceptance,apiAcceptance,productionAcceptance,defenseAcceptance} from '../../p7-platforms/labs.mjs';
import {boundaryViolations,dependencyCycle,safeLog} from '../../p6-operations/labs.mjs';
import {matrixGate,releaseDecision,topologyPolicy,latencyReport} from '../../p6-quality/labs.mjs';
export const solve=async(req,res)=>{let size=0,parts=[];for await(const c of req){size+=c.length;if(size<=64)parts.push(c);}if(size>64){res.writeHead(413).end();return;}if(req.headers['content-type']!=='application/pdf'||!Buffer.concat(parts).subarray(0,5).equals(Buffer.from('%PDF-'))){res.writeHead(415).end();return;}res.writeHead(201).end();};
