import test from 'node:test';
import assert from 'node:assert/strict';
import {createWorkspace} from '../examples/capstone-workspace/workspace.mjs';

test('capstone owner can create, read and update; foreign and anonymous cannot',()=>{
 const w=createWorkspace();
 const a=w.create('alice','alpha',{title:'Review design'});
 assert.equal(a.status,201);
 const b=w.create('bob','beta',{title:'Beta private'});
 assert.equal(b.status,201);
 assert.deepEqual(w.list('alice','alpha').body,[a.body]);
 assert.equal(w.read('alice','alpha',a.body.id).status,200);
 assert.deepEqual(w.read('bob','beta',a.body.id),w.read('bob','beta','missing'));
 assert.equal(w.read('bob','alpha',a.body.id).status,404);
 assert.equal(w.read(null,'alpha',a.body.id).status,401);
 assert.equal(w.read('avery','alpha',a.body.id).status,200);
 assert.equal(w.update('avery','alpha',a.body.id,{status:'done',expectedVersion:1}).status,403);
 assert.equal(w.update('alice','alpha',a.body.id,{status:'done',expectedVersion:1}).body.version,2);
 assert.equal(w.read('bob','beta',b.body.id).body.status,'todo');
});
test('invalid input and stale updates leave tasks and audit unchanged',()=>{
 const w=createWorkspace();
 assert.equal(w.create('alice','alpha',{title:'',tenant:'beta'}).status,422);
 assert.equal(w.create('alice','alpha',{title:'x'.repeat(121)}).status,422);
 const a=w.create('alice','alpha',{title:'A1'}).body;
 const done=w.update('alice','alpha',a.id,{status:'doing',expectedVersion:1});
 assert.equal(done.status,200);
 const before=w.evidence();
 assert.equal(w.update('alice','alpha',a.id,{status:'done',expectedVersion:1}).status,409);
 assert.equal(w.update('alice','alpha',a.id,{status:'invalid',expectedVersion:2}).status,422);
 assert.deepEqual(w.evidence(),before);
 assert.deepEqual(w.read('alice','alpha',a.id).body,done.body);
});
test('notification failure does not roll back task and replay is idempotent',()=>{
 const w=createWorkspace();
 const a=w.create('alice','alpha',{title:'A1'}).body;
 const [event]=w.evidence().pending;
 assert.equal(w.deliver(event.id,{fail:true}),'retry');
 assert.equal(w.evidence().pending.length,1);
 assert.equal(w.read('alice','alpha',a.id).status,200);
 assert.equal(w.deliver(event.id),'delivered');
 assert.equal(w.deliver(event.id),'duplicate');
 assert.equal(w.deliver('missing'),'missing');
 assert.equal(w.evidence().pending.length,0);
 assert.deepEqual(w.evidence().delivered,[event.id]);
 assert.equal(w.evidence().audit.length,1);
});
test('returned task and evidence objects cannot mutate stored records',()=>{
 const w=createWorkspace();
 const a=w.create('alice','alpha',{title:'A1'}).body;
 a.title='tampered';
 const evidence=w.evidence();evidence.audit[0].tenant='beta';evidence.pending[0].version=99;
 assert.equal(w.read('alice','alpha',a.id).body.title,'A1');
 assert.equal(w.evidence().audit[0].tenant,'alpha');
 assert.equal(w.evidence().pending[0].version,1);
});
