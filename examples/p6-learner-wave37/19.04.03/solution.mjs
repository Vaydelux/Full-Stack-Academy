/** 19.04.03 Batched database load — local reference. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {writeFileSync,chmodSync} from 'node:fs';
import {latencyReport,matrixGate,topologyPolicy} from '../../p6-quality/labs.mjs';
import {capacity,dependencyCycle} from '../../p6-operations/labs.mjs';
import {retry} from '../../p6-runtime/resilience.mjs';
export const solve=(db,n)=>{const stmt=db.prepare('INSERT INTO events(payload) VALUES(?)');db.exec('BEGIN');try{for(let i=0;i<n;i++)stmt.run('event-'+i);db.exec('COMMIT');}catch(e){db.exec('ROLLBACK');throw e;}return db.prepare('SELECT count(*) n FROM events').get().n;};
