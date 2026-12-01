import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
import {spawnSync} from 'node:child_process';import {mkdtempSync,chmodSync,readFileSync,statSync,rmSync} from 'node:fs';import {join} from 'node:path';
test("20.04.01 Actual Linux identity denial on restricted fixture",{timeout:90000},async t=>{
assert.equal(process.platform,'linux');assert.equal(spawnSync('sudo',['-n','-u','nobody','--','id','-u'],{encoding:'utf8'}).stdout.trim(),'65534');const dir=mkdtempSync('/tmp/academy-permissions-'),p=join(dir,'fixture');try{chmodSync(dir,0o755);solve(p);assert.equal(readFileSync(p,'utf8'),'synthetic');const actual=spawnSync('sudo',['-n','-u','nobody','--','cat',p],{encoding:'utf8'});assert.notEqual(actual.status,0);assert.equal(actual.stdout,'');assert.match(actual.stderr,/Permission denied/i);assert.equal(statSync(p).mode&0o777,0o400);}finally{rmSync(dir,{recursive:true,force:true});}
});
