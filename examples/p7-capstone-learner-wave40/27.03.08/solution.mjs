/** 27.03.08 Atomic workspace write and audit; local reference; synthetic fixtures only. */
import assert from 'node:assert/strict';
import {createHmac,timingSafeEqual,createHash} from 'node:crypto';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {webAcceptance,apiAcceptance,productionAcceptance,defenseAcceptance} from '../../p7-platforms/labs.mjs';
import {boundaryViolations,dependencyCycle,safeLog} from '../../p6-operations/labs.mjs';
import {matrixGate,releaseDecision,topologyPolicy,latencyReport} from '../../p6-quality/labs.mjs';
export const solve=(db,req,res)=>{if(req.headers.authorization!=='Bearer alpha'){res.writeHead(401).end();return;}if(req.method==='POST'){db.exec('BEGIN');try{db.prepare('INSERT INTO task VALUES(?,?)').run('one','alpha');db.prepare('INSERT INTO audit VALUES(?)').run('created');db.exec('COMMIT');res.writeHead(201).end();}catch{db.exec('ROLLBACK');res.writeHead(409).end();}return;}res.setHeader('content-type','application/json');res.end(JSON.stringify(db.prepare('SELECT id FROM task WHERE tenant=?').all('alpha')));};
