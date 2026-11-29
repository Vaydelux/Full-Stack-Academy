import assert from 'node:assert/strict';
import {createHmac,timingSafeEqual,randomUUID,randomBytes} from 'node:crypto';
import {clients,login,pair,execute,report,ok,no,eventually} from './exact-api-helpers.mjs';
export async function qualifyExactServer(context){
 const {db,admin,users,origin}=context,make=clients(context),a=make(),b=make();
 const aid=await login(a,users[0]),bid=await login(b,users[1]);assert.notEqual(aid,bid);
 {
  const p=pair('14.03.06','narrow-service-role-operations','ts'),own=randomUUID(),foreign=randomUUID();
  await db.query('CREATE TABLE public.documents(id uuid PRIMARY KEY,tenant_id text NOT NULL,active boolean NOT NULL DEFAULT true); ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY; REVOKE ALL ON public.documents FROM anon,authenticated; GRANT SELECT,UPDATE ON public.documents TO service_role;');
  await db.query('INSERT INTO public.documents(id,tenant_id) VALUES ($1,$2),($3,$4)',[own,'alpha',foreign,'beta']);
  await db.query("NOTIFY pgrst, 'reload schema'");
  await eventually(async()=>{const x=await admin.from('documents').select('id');return !x.error&&x.data?.length===2;});
  const factory=(url,key)=>{assert.equal(url,origin);assert.equal(key,'synthetic-server-placeholder');return admin;};
  const proc={env:{NEXT_PUBLIC_SUPABASE_SECRET_KEY:'synthetic-server-placeholder',SUPABASE_URL:origin,SUPABASE_SECRET_KEY:'synthetic-server-placeholder'}};
  const active=async id=>(await db.query('SELECT active FROM public.documents WHERE id=$1',[id])).rows[0].active;
  await execute(p.red,{createClient:factory,publicUrl:origin,process:proc,documentId:foreign});assert.equal(await active(foreign),false);
  await db.query('UPDATE public.documents SET active=true');
  const moderate=await execute(p.green,{createClient:factory,process:proc},'return moderateDocument;');
  await assert.rejects(moderate({id:bid,tenantId:'beta',canModerate:false},foreign),/Forbidden/);
  await moderate({id:aid,tenantId:'alpha',canModerate:true},foreign);assert.equal(await active(foreign),true);
  await moderate({id:aid,tenantId:'alpha',canModerate:true},own);assert.equal(await active(own),false);
  no(await a.from('documents').update({active:false}).eq('id',foreign),'Ordinary client modified admin table');
  report(p,['actual red unscoped privileged update','actual green tenant-scoped privileged update','foreign record unchanged','nonmoderator denied','ordinary user cannot access privileged table'],['derive actor permissions from fresh real server membership, browser bundle and audit log review']);
 }
 {
  const p=pair('14.04.07','authenticated-webhook-processing','ts'),secret=randomBytes(32).toString('hex');
  await db.query('CREATE SCHEMA academy_webhook; REVOKE ALL ON SCHEMA academy_webhook FROM PUBLIC; CREATE TABLE academy_webhook.inbox(id text PRIMARY KEY,tenant_id text NOT NULL); CREATE TABLE academy_webhook.unsafe_effects(path text NOT NULL);');
  let handler;await execute(p.red,{app:{post:(_path,fn)=>{handler=fn;}},processDocument:async path=>{await db.query('INSERT INTO academy_webhook.unsafe_effects VALUES ($1)',[path]);}});
  assert.equal(typeof handler,'function');
  for(let i=0;i<2;i++)await handler({body:{objectPath:'synthetic'}},{sendStatus:status=>assert.equal(status,200)});
  assert.equal((await db.query('SELECT count(*)::int AS n FROM academy_webhook.unsafe_effects')).rows[0].n,2);
  const processOnceWithDatabaseUniqueEventId=async event=>{
   if(event.tenantId!=='alpha')throw Error('Forbidden tenant');
   await db.query('INSERT INTO academy_webhook.inbox VALUES ($1,$2) ON CONFLICT(id) DO NOTHING',[event.id,event.tenantId]);
  };
  const accept=await execute(p.green,{createHmac,timingSafeEqual,Buffer,requiredSecret:secret,processOnceWithDatabaseUniqueEventId},'return acceptWebhook;');
  const sign=body=>createHmac('sha256',secret).update(body).digest('hex'),body=Buffer.from(JSON.stringify({id:randomUUID(),tenantId:'alpha'}));
  await assert.rejects(accept(body,''),/Unauthorized/);
  await assert.rejects(accept(Buffer.concat([body,Buffer.from(' ')]),sign(body)),/Unauthorized/);
  const forged=Buffer.from(JSON.stringify({id:randomUUID(),tenantId:'beta'}));await assert.rejects(accept(forged,sign(forged)),/Forbidden tenant/);
  await Promise.all(Array.from({length:8},()=>accept(body,sign(body))));
  assert.equal((await db.query('SELECT count(*)::int AS n FROM academy_webhook.inbox')).rows[0].n,1);
  report(p,['red handler duplicates real SQL side effect','raw HMAC signature required','altered bytes rejected','signed forbidden tenant denied','eight replays deduplicated by database unique key'],['actual webhook provider and HTTP raw-body middleware; durable worker crash/retry and transaction side effects']);
 }
 {
  const p=pair('14.04.08','safe-document-upload-capstone','ts'),bucket='academy_private_docs';
  ok(await admin.storage.createBucket(bucket,{public:false,allowedMimeTypes:['application/pdf'],fileSizeLimit:5*1024*1024}),'Private bucket creation failed');
  await db.query("CREATE POLICY academy_capstone_owner_read ON storage.objects FOR SELECT TO authenticated USING (bucket_id='academy_private_docs' AND (storage.foldername(name))[1]=(SELECT auth.uid())::text); CREATE SCHEMA academy_upload; REVOKE ALL ON SCHEMA academy_upload FROM PUBLIC; CREATE TABLE academy_upload.documents(tenant_id text NOT NULL,owner_id uuid NOT NULL,object_path text UNIQUE NOT NULL,status text NOT NULL CHECK(status IN ('PENDING','READY','REJECTED')));");
  const prisma={document:{create:async({data})=>{await db.query('INSERT INTO academy_upload.documents VALUES ($1,$2,$3,$4)',[data.tenantId,data.ownerId,data.objectPath,data.status]);}}};
  const intent=await execute(p.green,{prisma,serverStorage:admin},'return createUploadIntent;');
  const actor={tenantId:'alpha',userId:aid,canWrite:true};
  await assert.rejects(intent({...actor,canWrite:false},randomUUID()),/Forbidden/);
  await assert.rejects(intent(actor,'../bad'),/Invalid document ID/);
  const id=randomUUID(),signed=await intent(actor,id);assert.equal(signed.path,aid+'/'+id+'.pdf');assert.ok(signed.token);
  const status=async path=>(await db.query('SELECT status FROM academy_upload.documents WHERE object_path=$1',[path])).rows[0].status;
  assert.equal(await status(signed.path),'PENDING');await assert.rejects(intent(actor,id),e=>e.code==='23505');
  const pdf=new Blob(['%PDF-1.4\nsynthetic\n%%EOF'],{type:'application/pdf'});
  ok(await a.storage.from(bucket).uploadToSignedUrl(signed.path,signed.token,pdf,{contentType:'application/pdf'}),'Real signed upload failed');
  const verify=async path=>{
   const data=ok(await admin.storage.from(bucket).download(path),'Server readback failed'),bytes=Buffer.from(await data.arrayBuffer());
   const valid=bytes.length>8&&bytes.length<=5*1024*1024&&bytes.subarray(0,5).toString()==='%PDF-';
   await db.query('UPDATE academy_upload.documents SET status=$1 WHERE object_path=$2 AND status=$3',[valid?'READY':'REJECTED',path,'PENDING']);
   if(!valid)ok(await admin.storage.from(bucket).remove([path]),'Rejected object cleanup failed');
  };
  assert.equal(await status(signed.path),'PENDING');await verify(signed.path);assert.equal(await status(signed.path),'READY');
  no(await b.storage.from(bucket).download(signed.path),'Beta read alpha object');
  const bad=await intent(actor,randomUUID());ok(await a.storage.from(bucket).uploadToSignedUrl(bad.path,bad.token,new Blob(['not pdf'],{type:'application/pdf'}),{contentType:'application/pdf'}),'Disguised MIME fixture upload failed');
  await verify(bad.path);assert.equal(await status(bad.path),'REJECTED');no(await a.storage.from(bucket).download(bad.path),'Rejected object exposed');
  report(p,['exact green intent with real SQL uniqueness adapter and Storage signing','PENDING until server readback','valid header READY','disguised MIME rejected and removed','foreign object read denied','duplicate intent rejected'],['real Prisma persistence and authenticated route; complete PDF validation malware scan and orphan reconciliation; exact red public upload']);
 }
}
