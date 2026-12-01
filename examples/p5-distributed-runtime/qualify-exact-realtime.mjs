import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {clients,login,synthetic,pair,execute,report,ok,join,deniedJoin,deadline,eventually} from './exact-api-helpers.mjs';
function capture(client,changes=false){
 let status,ready=false;const systems=[];
 const wrapper={channel:(...args)=>{
  const ch=client.channel(...args),subscribe=ch.subscribe.bind(ch);
  if(changes)ch.on('system',{},msg=>{const ext=String(msg.extension??'');const state=String(msg.status??'');systems.push({extension:ext,status:state});if(ext==='postgres_changes'&&state==='ok')ready=true;});
  ch.subscribe=()=>{status=deadline(new Promise(resolve=>subscribe((state,error)=>{if(['SUBSCRIBED','CHANNEL_ERROR','TIMED_OUT','CLOSED'].includes(state))resolve({status:state,error});})));return ch;};
  return ch;
 }};
 return {wrapper,status:()=>status,ready:()=>ready,systems};
}
export async function qualifyExactRealtime(context){
 const {db,admin,users}=context,make=clients(context),a=make(),a2=make(),b=make(),all=[a,a2,b];
 const extra=synthetic();ok(await admin.auth.admin.createUser({...extra,email_confirm:true}),'Third synthetic user creation failed');
 const aid=await login(a,users[0]),a2id=await login(a2,extra),bid=await login(b,users[1]);assert.equal(new Set([aid,a2id,bid]).size,3);
 const clear=async()=>{for(const c of all){await deadline(c.removeAllChannels(),5000);c.realtime.disconnect();}};
 try{
  await db.query('CREATE TABLE public.academy_realtime_memberships(user_id uuid NOT NULL,tenant_id text NOT NULL,PRIMARY KEY(user_id,tenant_id)); ALTER TABLE public.academy_realtime_memberships ENABLE ROW LEVEL SECURITY; GRANT SELECT ON public.academy_realtime_memberships TO authenticated; CREATE POLICY academy_membership_own ON public.academy_realtime_memberships FOR SELECT TO authenticated USING (user_id=(SELECT auth.uid()));');
  await db.query('INSERT INTO public.academy_realtime_memberships VALUES ($1,$2),($3,$4),($5,$6),($1,$7)',[aid,'alpha',a2id,'alpha',bid,'beta','gamma']);
  const p=pair('14.04.04','tenant-realtime-private-channel','sql');
  await db.query(p.red);
  assert.equal((await join(b.channel('tenant:alpha',{config:{private:true}}))).status,'SUBSCRIBED','Red broad private channel read did not allow foreign join');
  await clear();await db.query('DROP POLICY academic_open_broadcast ON realtime.messages');await db.query(p.green);
  await db.query("CREATE POLICY academy_tenant_broadcast_write ON realtime.messages FOR INSERT TO authenticated WITH CHECK (extension='broadcast' AND EXISTS(SELECT 1 FROM public.academy_realtime_memberships m WHERE m.user_id=(SELECT auth.uid()) AND m.tenant_id=split_part((SELECT realtime.topic()),':',2)));");
  const nonce=randomUUID();let delivered=false;
  const listener=a2.channel('tenant:alpha',{config:{private:true}}).on('broadcast',{event:'task.changed'},msg=>{if(msg.payload?.nonce===nonce)delivered=true;});
  const sender=a.channel('tenant:alpha',{config:{private:true,broadcast:{ack:true}}});
  assert.equal((await join(listener)).status,'SUBSCRIBED');assert.equal((await join(sender)).status,'SUBSCRIBED');
  assert.equal((await join(b.channel('tenant:beta',{config:{private:true}}))).status,'SUBSCRIBED');
  deniedJoin(await join(b.channel('tenant:alpha',{config:{private:true}})));
  assert.equal(await sender.send({type:'broadcast',event:'task.changed',payload:{nonce}}),'ok');await eventually(()=>delivered);
  await clear();
  report(p,['actual red foreign private join','exact green tenant policy','two alpha users broadcast','beta own channel positive control','beta alpha join denied'],['policy revocation on reconnect and production public channel setting']);
  {
   const p=pair('14.04.06','presence-broadcast-auth','ts');
   // Add narrowly scoped Presence policies, not global read/write.
   await db.query("CREATE POLICY academy_presence_read ON realtime.messages FOR SELECT TO authenticated USING (extension='presence' AND EXISTS(SELECT 1 FROM public.academy_realtime_memberships m WHERE m.user_id=(SELECT auth.uid()) AND m.tenant_id=split_part((SELECT realtime.topic()),':',2))); CREATE POLICY academy_presence_write ON realtime.messages FOR INSERT TO authenticated WITH CHECK (extension='presence' AND EXISTS(SELECT 1 FROM public.academy_realtime_memberships m WHERE m.user_id=(SELECT auth.uid()) AND m.tenant_id=split_part((SELECT realtime.topic()),':',2)));");
   const red=capture(b);await execute(p.red,{supabase:red.wrapper,tenantId:'alpha'},'return channel;');const redJoin=await red.status();
   assert.ok(['SUBSCRIBED','CHANNEL_ERROR'].includes(redJoin.status),'Public room test transport failed');await clear();
   let members={},invalidated=false;
   const first=capture(a),second=capture(a2);
   const ch=await execute(p.green,{supabase:first.wrapper,verifiedTenantId:'alpha',verifiedUserId:aid,renderMembers:x=>{members=x;},invalidateTaskQueryCache:()=>{invalidated=true;}},'return channel;');
   const peer=await execute(p.green,{supabase:second.wrapper,verifiedTenantId:'alpha',verifiedUserId:a2id,renderMembers:()=>{},invalidateTaskQueryCache:()=>{}},'return channel;');
   assert.equal((await first.status()).status,'SUBSCRIBED');assert.equal((await second.status()).status,'SUBSCRIBED');
   assert.equal(await ch.track({online:true}),'ok');assert.equal(await peer.track({online:true}),'ok');
   await eventually(()=>Object.hasOwn(members,aid)&&Object.hasOwn(members,a2id));
   await peer.send({type:'broadcast',event:'task.changed',payload:{}});await eventually(()=>invalidated);
   deniedJoin(await join(b.channel('tenant:alpha',{config:{private:true}})));
   await clear();
   report(p,['actual red public room result='+redJoin.status,'two independent alpha users present','broadcast invalidates cache','beta private join denied','channel teardown'],['public access disabled on production and forged send/reconnect tests']);
  }
  {
   const p=pair('14.04.05','postgres-change-tenant-subscriptions','ts');
   await db.query("CREATE TABLE public.tasks(id uuid PRIMARY KEY,tenant_id text NOT NULL,title text NOT NULL); ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY; GRANT SELECT ON public.tasks TO authenticated; CREATE POLICY academy_tasks_members ON public.tasks FOR SELECT TO authenticated USING (EXISTS(SELECT 1 FROM public.academy_realtime_memberships m WHERE m.user_id=(SELECT auth.uid()) AND m.tenant_id=tasks.tenant_id)); ALTER PUBLICATION supabase_realtime ADD TABLE public.tasks;");
   // Wait for publication and real Data API visibility before opening subscriptions.
   await db.query("NOTIFY pgrst, 'reload schema'");
   await eventually(async()=>{const x=await a.from('tasks').select('id');return !x.error&&Array.isArray(x.data);});
   // New connections isolate the change-feed extension from earlier room teardown.
   const ca=make(),cg=make(),cb=make();all.push(ca,cg,cb);
   await login(ca,users[0]);await login(cg,extra);await login(cb,users[1]);
   const red=capture(ca,true),green=capture(cg,true),other=capture(cb,true),redRows=[],greenRows=[],betaRows=[];
   await execute(p.red,{supabase:red.wrapper,render:x=>{redRows.push(x);}},'return channel;');
   await execute(p.green,{supabase:green.wrapper,activeTenant:{id:'alpha'},invalidateTaskQueryCache:x=>{greenRows.push(x.new);}},'return channel;');
   await execute(p.green,{supabase:other.wrapper,activeTenant:{id:'beta'},invalidateTaskQueryCache:x=>{betaRows.push(x.new);}},'return channel;');
   for(const item of [red,green,other])assert.equal((await item.status()).status,'SUBSCRIBED');
   try{await eventually(()=>[red,green,other].every(x=>x.ready()),45000);}
   catch(error){console.error(JSON.stringify({topic:'14.04.05',system:[red.systems,green.systems,other.systems],publication:(await db.query("SELECT count(*)::int AS n FROM pg_publication_tables WHERE pubname='supabase_realtime' AND schemaname='public' AND tablename='tasks'")).rows[0].n,slots:(await db.query("SELECT slot_type,active FROM pg_replication_slots")).rows}));throw error;}
   const [alpha,gamma,beta]=[randomUUID(),randomUUID(),randomUUID()];
   await db.query('INSERT INTO public.tasks VALUES ($1,$2,$3),($4,$5,$6),($7,$8,$9)',[alpha,'alpha','own',gamma,'gamma','other membership',beta,'beta','foreign']);
   try{await eventually(()=>redRows.some(x=>x.id===alpha)&&redRows.some(x=>x.id===gamma)&&greenRows.some(x=>x.id===alpha)&&betaRows.some(x=>x.id===beta),30000);}
   catch(error){console.error(JSON.stringify({topic:'14.04.05',red: redRows.map(x=>x.tenant_id),green:greenRows.map(x=>x.tenant_id),beta:betaRows.map(x=>x.tenant_id)}));throw error;}
   await new Promise(r=>setTimeout(r,1000));
   assert.ok(redRows.every(x=>x.tenant_id!=='beta'));assert.ok(greenRows.every(x=>x.tenant_id==='alpha'));assert.ok(betaRows.every(x=>x.tenant_id==='beta'));
   await clear();
   report(p,['actual unfiltered red receives two authorized tenants','green filtered alpha receives own task','beta independent positive control','RLS rejects unrelated tenant events','teardown'],['DELETE and replica identity semantics; membership revocation after reconnect']);
  }
 }finally{await clear();}
}
