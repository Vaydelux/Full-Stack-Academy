/**
 * Dependency-free teaching model. Synthetic identities are passed by the test
 * harness, not verified tokens. No HTTP, database, Redis or external service.
 */
export function createWorkspace() {
  const memberships=new Map([
    ['alice',new Map([['alpha','editor']])],
    ['avery',new Map([['alpha','viewer']])],
    ['bob',new Map([['beta','editor']])]
  ]);
  const tasks=new Map(), audit=[], outbox=new Map(), delivered=new Set();
  let nextId=1;
  const role=(actor,tenant)=>memberships.get(actor)?.get(tenant);
  const result=(status,body)=>({status,body});
  const copyTask=task=>({...task});
  const deny=()=>result(404,{error:'not-found'});
  function access(actor,tenant,write=false) {
    if(!memberships.has(actor))return result(401,{error:'unauthenticated'});
    const member=role(actor,tenant);
    if(!member)return deny();
    if(write&&member!=='editor')return result(403,{error:'forbidden'});
    return null;
  }
  function record(actor,task,action) {
    const event={id:'event-'+(audit.length+1),actor,tenant:task.tenant,taskId:task.id,version:task.version,action};
    audit.push(event);
    outbox.set(event.id,{id:event.id,tenant:task.tenant,taskId:task.id,version:task.version});
  }
  function create(actor,tenant,input) {
    const blocked=access(actor,tenant,true);if(blocked)return blocked;
    if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(k=>k!=='title')||typeof input.title!=='string'||!input.title.trim()||input.title.trim().length>120)return result(422,{error:'invalid-task'});
    const task={id:'task-'+nextId++,tenant,title:input.title.trim(),status:'todo',version:1};
    tasks.set(task.id,task);record(actor,task,'created');
    return result(201,copyTask(task));
  }
  function read(actor,tenant,id) {
    const blocked=access(actor,tenant);if(blocked)return blocked;
    const task=tasks.get(id);return !task||task.tenant!==tenant?deny():result(200,copyTask(task));
  }
  function list(actor,tenant) {
    const blocked=access(actor,tenant);if(blocked)return blocked;
    return result(200,[...tasks.values()].filter(task=>task.tenant===tenant).map(copyTask));
  }
  function update(actor,tenant,id,input) {
    const blocked=access(actor,tenant,true);if(blocked)return blocked;
    const task=tasks.get(id);if(!task||task.tenant!==tenant)return deny();
    if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(k=>!['status','expectedVersion'].includes(k))||!['todo','doing','done'].includes(input.status)||!Number.isSafeInteger(input.expectedVersion)||input.expectedVersion<1)return result(422,{error:'invalid-update'});
    if(task.version!==input.expectedVersion)return result(409,{error:'version-conflict'});
    const next={...task,status:input.status,version:task.version+1};
    tasks.set(id,next);record(actor,next,'updated');return result(200,copyTask(next));
  }
  // A local simulation of a consumer using stable event IDs, not a durable queue.
  function deliver(id,{fail=false}={}) {
    const event=outbox.get(id);if(!event)return 'missing';
    if(delivered.has(id))return 'duplicate';
    if(fail)return 'retry';
    delivered.add(id);return 'delivered';
  }
  function evidence() {
    return {audit:audit.map(x=>({...x})),pending:[...outbox.values()].filter(x=>!delivered.has(x.id)).map(x=>({...x})),delivered:[...delivered]};
  }
  return {create,read,list,update,deliver,evidence};
}
