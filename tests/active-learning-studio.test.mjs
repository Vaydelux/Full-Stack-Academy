import test from 'node:test';
import assert from 'node:assert/strict';
import {restoreFocus} from '../scripts/focus-clock.mjs';
import {systemLessonIds,cascadeModel,boxModel,eventLoopModel,promiseModel,idempotencyModel,rateLimitModel} from '../scripts/system-models.mjs';
test('cascade and box models expose correct controlled constraints',()=>{
 assert.equal(cascadeModel(true,true).specificity,'1-0-0');
 assert.equal(cascadeModel(false,true).winner,'Later class selector');
 assert.equal(cascadeModel(false,false).winner,'Earlier class selector');
 assert.deepEqual(boxModel(160,16,2,false),{outer:196,content:160});
 assert.deepEqual(boxModel(160,16,2,true),{outer:160,content:124});
 assert.deepEqual(boxModel(10,8,2,true),{outer:20,content:0});
});
test('synthetic async ordering and aggregate behavior preserve semantics',()=>{
 assert.deepEqual(eventLoopModel(true,true).slice(-3),['Script ends','Run promise reaction','Run timer task']);
 assert.deepEqual(eventLoopModel(false,false),['Script starts','Script ends']);
 assert.equal(promiseModel('all',true).status,'rejected');
 assert.deepEqual(promiseModel('allSettled',true).items,['fulfilled','rejected','fulfilled']);
 assert.equal(promiseModel('all',false).status,'fulfilled');
});
test('idempotency and rate windows stay bounded across all supported inputs',()=>{
 for(let n=0;n<=20;n++)for(let l=1;l<=10;l++){
  const r=rateLimitModel(n,l);assert.equal(r.accepted+r.rejected,n);assert.ok(r.accepted<=l);
  assert.deepEqual(idempotencyModel(n,true),{effects:Math.min(1,n),replayed:Math.max(0,n-1)});
  assert.equal(idempotencyModel(n,false).effects,n);
 }
 assert.equal(new Set(systemLessonIds).size,6);
});
test('focus restoration validates input and recovers wall-clock deadlines',()=>{
 const now=1000000;
 assert.equal(restoreFocus(null,now).duration,1500);
 const running={duration:300,remaining:300,deadline:now+290000,finished:false};
 assert.equal(restoreFocus(JSON.stringify(running),now).remaining,290);
 assert.equal(restoreFocus(JSON.stringify(running),now+300000).finished,true);
 assert.equal(restoreFocus(JSON.stringify({...running,deadline:now+999999}),now).deadline,null);
 assert.equal(restoreFocus(JSON.stringify({...running,remaining:-1}),now).duration,1500);
 assert.equal(restoreFocus(JSON.stringify({...running,deadline:null,remaining:25}),now).remaining,25);
 assert.equal(restoreFocus('{bad',now).duration,1500);
});
