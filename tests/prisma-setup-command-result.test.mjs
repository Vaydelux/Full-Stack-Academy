import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {assertSetupCommandResult} from '../examples/p4-runtime/prisma/topic-data/setup-command-result.mjs';
const run=code=>spawnSync(process.execPath,['-e',code],{encoding:'utf8',timeout:5000});
test('positive and negative expectations are disjoint, using actual process exits',()=>{
 const pass=run('process.exit(0)'),fail=run('process.exit(1)');
 assert.equal(assertSetupCommandResult(pass,0,['validate']).status,0);
 assert.equal(assertSetupCommandResult(fail,1,['db','seed']).status,1);
 assert.throws(()=>assertSetupCommandResult(pass,1,['db','seed']),/Expected negative/);
 assert.throws(()=>assertSetupCommandResult(fail,0,['validate']),/Pinned CLI/);
});
test('process errors, signals, absent status and unknown expectations never count as negative evidence',()=>{
 for(const r of [{error:Error('spawn'),status:1},{signal:'SIGTERM',status:null},{status:null}])assert.throws(()=>assertSetupCommandResult(r,1,['db','seed']));
 assert.throws(()=>assertSetupCommandResult({status:0},2,['validate']));
});
test('diagnostic output reports only allowlisted codes, not URL or passwords',()=>{
 const secret='postgres://owner:synthetic-secret@127.0.0.1/academy_test_prisma';
 assert.throws(()=>assertSetupCommandResult({status:1,stderr:'P2002 '+secret},0,['db','seed']),e=>e.message.includes('P2002')&&!e.message.includes(secret)&&!e.message.includes('synthetic-secret'));
});
