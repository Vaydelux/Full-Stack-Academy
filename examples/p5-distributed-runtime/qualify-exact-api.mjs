/** Exact retained snippets exercised with the pinned local SDK and synthetic accounts.
 * Admin is confined to fixture setup and explicitly server-side storage examples.
 * Never print raw SDK responses, JWTs, signed capabilities or credentials. */
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createClient} from '@supabase/supabase-js';
import {pair,execute} from '../p4-runtime/prisma/topic-data/setup-pair.mjs';
const bucket='academy_private_docs';
const report=(p,checks,remaining)=>console.log('API_TOPIC '+JSON.stringify({id:p.id,sourceDigest:p.sourceDigest,checks,remaining,publicationApproved:false}));
const ok=(result,message)=>{assert.ok(!result.error,message);return result.data;};
const no=(result,message)=>assert.ok(result.error,message);
export async function qualifyExactApi({db,admin,users,origin,key,localFetch}){
 assert.equal(process.env.ACADEMY_DISPOSABLE_SUPABASE_RUNNER,'YES');
 assert.equal(origin,'http://127.0.0.1:54321');
 const make=()=>createClient(origin,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{fetch:localFetch}});
 const a=make(),b=make();
 const login=async(client,user)=>{const data=ok(await client.auth.signInWithPassword(user),'Synthetic login failed');assert.ok(data.user?.id&&data.session);return data.user.id;};
 const aid=await login(a,users[0]),bid=await login(b,users[1]);assert.notEqual(aid,bid);
 {
  const p=pair('14.02.06','verified-jwt-claims','ts');
  const fake='e30.'+Buffer.from(JSON.stringify({app_metadata:{role:'admin'}})).toString('base64url')+'.fake';
  let allowed=false;await execute(p.red,{token:fake,allowAdmin:()=>{allowed=true;}});assert.equal(allowed,true);
  for(const [client,id] of [[a,aid],[b,bid]])assert.equal(await execute(p.green,{supabase:client},'return userId;'),id);
  await assert.rejects(execute(p.green,{supabase:make()},'return userId;'),/Unauthenticated/);
  report(p,['forged decoded admin payload accepted by red','real SDK claims and fresh user agree for two users','missing session denied'],['asymmetric JWKS rotation and revocation-sensitive policy']);
 }
 {
  const p=pair('14.02.08','end-to-end-login-boundary','ts');
  await db.query('CREATE TABLE public.memberships (user_id uuid NOT NULL, tenant_id text NOT NULL, role text NOT NULL, PRIMARY KEY(user_id,tenant_id)); ALTER TABLE public.memberships ENABLE ROW LEVEL SECURITY; CREATE POLICY academy_exact_own_memberships ON public.memberships FOR SELECT TO authenticated USING (user_id=(SELECT auth.uid())); GRANT SELECT ON public.memberships TO authenticated;');
  await db.query('INSERT INTO public.memberships VALUES ($1,$2,$3),($4,$5,$6)',[aid,'alpha','member',bid,'beta','member']);
  await db.query("NOTIFY pgrst, 'reload schema'");
  // Wait for PostgREST schema cache, bounded and no raw response logging.
  let visible=false;for(let i=0;i<20;i++){const x=await a.from('memberships').select('tenant_id').eq('user_id',aid);if(!x.error&&x.data?.length===1){visible=true;break;}await new Promise(r=>setTimeout(r,250));}
  assert.equal(visible,true,'Membership cache not ready');
  ok(await a.auth.updateUser({data:{isAdmin:true}}),'Synthetic user metadata update failed');
  assert.equal(await execute(p.red,{supabase:a,listAllTenants:()=> 'red-leak'}),'red-leak');
  for(const [client,id,tenant] of [[a,aid,'alpha'],[b,bid,'beta']])assert.deepEqual(await execute(p.green,{supabase:client,verifiedTenantId:tenant}),{userId:id,tenantId:tenant,role:'member'});
  await assert.rejects(execute(p.green,{supabase:a,verifiedTenantId:'beta'}),/Forbidden/);
  await assert.rejects(execute(p.green,{supabase:make(),verifiedTenantId:'alpha'}),/Unauthenticated/);
  await db.query('DELETE FROM public.memberships WHERE user_id=$1',[aid]);
  await assert.rejects(execute(p.green,{supabase:a,verifiedTenantId:'alpha'}),/Forbidden/);
  report(p,['real mutable user metadata demonstrates red trust flaw','real Auth and REST RLS membership for both users','foreign tenant and anonymous denied','membership revocation denied'],['Next.js browser SSR login and callback flow']);
 }
 {
  const p=pair('14.04.01','bucket-visibility-boundary','ts');
  await execute(p.red,{supabase:admin});
  const red=ok(await admin.storage.getBucket(bucket),'Red bucket missing');assert.equal(red.public,true);
  ok(await admin.storage.deleteBucket(bucket),'Empty red bucket cleanup failed');
  await execute(p.green,{admin});
  const green=ok(await admin.storage.getBucket(bucket),'Green bucket missing');assert.equal(green.public,false);
  assert.ok(green.allowed_mime_types.includes('application/pdf')&&green.allowed_mime_types.includes('image/png'));
  assert.ok(Number(green.file_size_limit)>0);
  report(p,['actual red public bucket','actual green private bucket and MIME restrictions'],['public anonymous object read negative control and full content scan']);
 }
 const path=aid+'/'+randomUUID()+'.pdf',foreign=bid+'/'+randomUUID()+'.pdf',pdf=new Blob(['%PDF-1.4\nsynthetic\n%%EOF'],{type:'application/pdf'});
 ok(await admin.storage.from(bucket).upload(path,pdf,{contentType:'application/pdf'}),'Owner fixture upload failed');
 ok(await admin.storage.from(bucket).upload(foreign,pdf,{contentType:'application/pdf'}),'Peer fixture upload failed');
 {
  const p=pair('14.03.05','private-storage-owner-policies','sql');
  await db.query(p.red);
  ok(await a.storage.from(bucket).download(foreign),'Red broad policy did not expose peer file');
  await db.query('DROP POLICY lab_private_objects_read ON storage.objects');
  await db.query(p.green);
  ok(await a.storage.from(bucket).download(path),'Owner read failed');
  ok(await b.storage.from(bucket).download(foreign),'Peer own read failed');
  no(await a.storage.from(bucket).download(foreign),'Foreign download allowed');
  no(await b.storage.from(bucket).download(path),'Peer foreign download allowed');
  no(await make().storage.from(bucket).download(path),'Anonymous download allowed');
  report(p,['exact red broad policy real peer file exposure','exact green owner downloads','two foreign reads denied','anonymous denied'],['signed download expiry and public bucket exposure contrast']);
 }
 {
  const p=pair('14.04.02','safe-signed-upload-authorization','ts');
  const documentId=randomUUID(),unsafe=bid+'/'+randomUUID()+'.pdf';
  const red=await execute(p.red,{service:admin,request:{body:{path:unsafe}}});
  assert.ok(red?.token&&red.path===unsafe,'Red arbitrary signing path not observed');
  const issue=await execute(p.green,{service:admin},'return issueUpload;');
  await assert.rejects(issue({userId:aid,tenantId:'alpha',canUpload:false},documentId),/Forbidden/);
  await assert.rejects(issue({userId:aid,tenantId:'alpha',canUpload:true},'../bad'),/Invalid ID/);
  const signed=await issue({userId:aid,tenantId:'alpha',canUpload:true},documentId);
  assert.equal(signed.path,aid+'/'+documentId+'.pdf');assert.ok(signed.token);
  ok(await a.storage.from(bucket).uploadToSignedUrl(signed.path,signed.token,pdf,{contentType:'application/pdf'}),'Signed upload failed');
  ok(await a.storage.from(bucket).download(signed.path),'Signed upload readback failed');
  no(await b.storage.from(bucket).download(signed.path),'Foreign signed object read allowed');
  report(p,['real arbitrary path signing red','permission and invalid path denial','server-derived signed path','real signed upload/readback','foreign read denied'],['HTTP actor binding, expiration and capability replay checks']);
 }
 {
  const p=pair('14.04.03','validate-storage-content-size','ts');
  await db.query("CREATE POLICY academy_exact_storage_insert ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id='academy_private_docs' AND (storage.foldername(name))[1]=(SELECT auth.uid())::text)");
  // Red tries an arbitrary filename, while bucket policy independently denies it.
  await execute(p.red,{supabase:a,file:new File([pdf],'unsafe.pdf',{type:'application/pdf'})});
  no(await a.storage.from(bucket).download('unsafe.pdf'),'Unscoped object unexpectedly accessible');
  const input=new File([pdf],'safe.pdf',{type:'application/pdf'}),chosen=randomUUID();
  await execute(p.green,{supabase:a,file:input,verifiedUserId:aid,crypto:{randomUUID:()=>chosen}});
  ok(await a.storage.from(bucket).download(aid+'/'+chosen),'Valid MIME/size upload failed');
  for(const file of [new File([],'empty.pdf',{type:'application/pdf'}),new File(['x'],'bad.txt',{type:'text/plain'}),new File([new Uint8Array(5*1024*1024+1)],'large.pdf',{type:'application/pdf'})]){
   await assert.rejects(execute(p.green,{supabase:a,file,verifiedUserId:aid,crypto:{randomUUID:()=>randomUUID()}}),/Rejected upload/);
  }
  report(p,['actual owner upload and download','empty wrong MIME and oversized inputs rejected'],['server byte sniffing, malware scanning and independent bucket size enforcement']);
 }
 {
  const p=pair('14.02.07','session-signout-refresh','ts'),peer=make();
  await login(peer,users[0]);const prior=ok(await peer.auth.getSession(),'Peer session missing').session;
  assert.ok(prior?.refresh_token);let cleared=false;
  await execute(p.red,{localStorage:{removeItem:()=>{}},setIsSignedIn:()=>{}});
  assert.ok(ok(await peer.auth.getSession(),'Peer session read failed').session);
  await execute(p.green,{supabase:a,queryClient:{clear:()=>{cleared=true;}}});
  assert.equal(cleared,true);assert.equal(ok(await a.auth.getSession(),'Local session read failed').session,null);
  no(await peer.auth.refreshSession({refresh_token:prior.refresh_token}),'Global signout left peer refresh usable');
  assert.equal(ok(await b.auth.getUser(),'Unrelated user affected').user.id,bid);
  report(p,['red UI clearing leaves real peer session','real global signout and local cache clear','peer refresh rejected','unrelated identity remains valid'],['browser cookie cleanup and existing access-token expiry']);
 }
 // Entire stack is discarded by the caller. Do not directly mutate storage metadata.
}
