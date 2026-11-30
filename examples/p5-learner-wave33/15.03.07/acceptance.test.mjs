import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes,generateKeyPairSync,sign,createHmac} from 'node:crypto';
import {join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
import {fixture,httpFixture,op,editor,reader,admin,other,fault} from '../../p7-runtime/topic-security-fixture.mjs';
import {openWorkspace} from '../../p7-runtime/workspace.mjs';
import {dbFixture,httpFixture as localHttp,body} from '../../p6-runtime/topic-local-fixture.mjs';
import {streamFixture,frames} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("15.03.07 Dependency metadata validation",{timeout:20000},async t=>{
const good={version:'1.0.0',integrity:'sha512-'+Buffer.alloc(64).toString('base64'),resolved:'https://registry.npmjs.org/example/-/example-1.0.0.tgz'};assert.equal(solve(good),true);assert.equal(solve({...good,integrity:''}),false);assert.equal(solve({...good,resolved:'http://registry.npmjs.org/example'}),false);assert.equal(solve({...good,integrity:'sha512-YQ=='}),false);
});
