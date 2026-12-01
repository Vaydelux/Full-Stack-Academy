import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac,randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {page} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("27.05.06 Artifact digest manifest",{timeout:30000},async t=>{const {db}=dbFixture(t);db.exec('CREATE TABLE artifact(id TEXT PRIMARY KEY,sha TEXT)');const bytes=Buffer.from('synthetic evidence');solve(db,'one',bytes);assert.equal(db.prepare('SELECT sha FROM artifact').get().sha,createHash('sha256').update(bytes).digest('hex'));});
