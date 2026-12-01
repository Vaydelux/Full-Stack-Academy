import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash,createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {stripTypeScriptTypes} from 'node:module';
const root=new URL('../../../../',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8').replaceAll('\r\n','\n');
const modules={'setup':['13.01','13.04'],'architecture':['14.01'],'auth':['14.02'],'storage':['14.03','14.04']};
const manifestFolders={'13.01':'p4-prisma-setup','13.04':'p4-prisma-supabase-integration','14.01':'p4-supabase-architecture','14.02':'p4-supabase-auth','14.03':'p4-supabase-rls','14.04':'p4-supabase-storage-realtime'};
const group=process.env.ACADEMY_CONTRACT_GROUP;
assert.ok(Object.hasOwn(modules,group),'Explicit contract group required');
const pairs=new Map();
for(const moduleId of modules[group]){
 const manifest=JSON.parse(read('examples/'+manifestFolders[moduleId]+'/module.json'));
 assert.equal(manifest.lessons.length,8);
 for(const row of manifest.lessons){
  const article=read('drafts/p4/lessons/'+row.id+'.mdx'),base='drafts/p4/labs/'+row.slug+'/';
  const red=read(base+'starter.'+row.extension),green=read(base+'solution.'+row.extension),acceptance=read(base+'acceptance.md');
  const fence=String.fromCharCode(96).repeat(3);
  assert.deepEqual([...article.matchAll(new RegExp(fence+row.language+'\\n([\\s\\S]*?)\\n'+fence,'g'))].map(x=>x[1].trim()),[red.trim(),green.trim()]);
  assert.ok(acceptance.startsWith('# '+row.id+' '));
  pairs.set(row.id,{red,green,sourceDigest:createHash('sha256').update(JSON.stringify([article,red,green,acceptance])).digest('hex')});
 }
}
const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
function run(id,side,context={},tail=''){
 const pair=pairs.get(id);assert.ok(pair);
 // Only retained lesson code; imports are injected as test doubles, never networked.
 const source=pair[side].replace(/^import .*;\s*$/gm,'').replace(/^export /gm,'');
 const wrapped=stripTypeScriptTypes('async function __lesson(){\n'+source+'\n'+tail+'\n}',{mode:'strip'});
 return new AsyncFunction(...Object.keys(context),wrapped+'\nreturn __lesson();')(...Object.values(context));
}
function topic(id,checks,fn){
 if(!pairs.has(id))return;
 test(id+' '+checks.join(', '),async()=>{
  await fn();
  console.log('CONTRACT_TOPIC '+JSON.stringify({id,sourceDigest:pairs.get(id).sourceDigest,checks,scope:'isolated-snippet-contract-with-test-doubles',runtimeQualified:false,publicationApproved:false}));
 });
}
const proc=env=>({env});
const endpoints={DATABASE_URL:'synthetic-shared',DATABASE_DIRECT_URL:'synthetic-direct',DATABASE_POOL_URL:'synthetic-pool'};
for(const [id,tail,expected] of [
 ['13.04.02','return dbEndpoints;',{migrations:'synthetic-direct',runtime:'synthetic-pool'}],
 ['14.01.06','return databaseConnections;',{migration:'synthetic-direct',runtime:'synthetic-pool'}]
]){
 topic(id,['separate endpoints','missing endpoint fails closed'],async()=>{
  assert.deepEqual(await run(id,'green',{process:proc(endpoints)},tail),expected);
  await assert.rejects(run(id,'green',{process:proc({DATABASE_DIRECT_URL:'direct'})},tail),/missing/i);
  const redTail=id==='13.04.02'?'return [urlForMigrations,urlForRuntime];':'return [migrationConnection,runtimeConnection];';
  assert.deepEqual(await run(id,'red',{process:proc(endpoints)},redTail),['synthetic-shared','synthetic-shared']);
 });
}
topic('14.01.02',['no production fallback','approval required','URL validation'],async()=>{
 assert.match(await run('14.01.02','red',{process:proc({})},'return supabaseUrl;'),/production-project/);
 for(const env of [{},{SUPABASE_TEST_URL:'https://test.example'},{SUPABASE_TEST_URL:'file:///tmp/test',ACADEMY_TEST_PROJECT_APPROVED:'YES'}]){
  const f=await run('14.01.02','green',{process:proc(env)},'return requireTestProjectUrl;');assert.throws(f);
 }
 const f=await run('14.01.02','green',{process:proc({SUPABASE_TEST_URL:'http://127.0.0.1:54321',ACADEMY_TEST_PROJECT_APPROVED:'YES'})},'return requireTestProjectUrl;');
 assert.equal(f(),'http://127.0.0.1:54321/');
});
topic('14.01.03',['public client uses publishable setting','missing config rejected'],async()=>{
 const env={NEXT_PUBLIC_SUPABASE_URL:'https://test.example',NEXT_PUBLIC_SUPABASE_SECRET_KEY:'fake-secret',NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:'fake-publishable'};
 const factory=(...args)=>args;
 assert.equal((await run('14.01.03','red',{process:proc(env),createClient:factory},'return client;'))[1],'fake-secret');
 assert.deepEqual(await run('14.01.03','green',{process:proc(env),createBrowserClient:factory},'return client;'),['https://test.example','fake-publishable']);
 await assert.rejects(run('14.01.03','green',{process:proc({}),createBrowserClient:factory}),/Missing browser config/);
});
topic('14.02.01',['unverified signup stays off dashboard','session branch','error denial'],async()=>{
 const redirects=[],email='user@example.test',password='synthetic-password';
 const auth=data=>({auth:{signUp:async()=>({data,error:null})}});
 const data={user:{id:'a'},session:null};
 await run('14.02.01','red',{supabase:auth(data),email,password,window:{location:{assign:x=>redirects.push(x)}}});
 assert.deepEqual(redirects,['/dashboard']);
 assert.deepEqual(await run('14.02.01','green',{supabase:auth(data),email,password}),{state:'verify-email'});
 assert.deepEqual(await run('14.02.01','green',{supabase:auth({session:{user:{id:'a'}}}),email,password}),{state:'signed-in',userId:'a'});
 await assert.rejects(run('14.02.01','green',{supabase:{auth:{signUp:async()=>({error:{message:'private'}})}},email,password}),/Sign-up failed/);
});
for(const [id,method,suffix] of [['14.02.03','signInWithOAuth','/auth/callback'],['14.02.05','resetPasswordForEmail','/auth/update-password']]){
 topic(id,['caller redirect ignored','trusted origin required','provider error fails'],async()=>{
  const calls=[],attack='https://attacker.example/',email='user@example.test';
  const supabase={auth:{[method]:async(...args)=>{calls.push(args);return {error:null};}}};
  const ctx={supabase,email,request:{query:{redirectTo:attack}},suppliedRedirect:attack,process:proc({NEXT_PUBLIC_APP_ORIGIN:'https://academy.example'})};
  await run(id,'red',ctx);assert.ok(JSON.stringify(calls.pop()).includes(attack));
  await run(id,'green',ctx);const call=JSON.stringify(calls.pop());assert.ok(call.includes('https://academy.example'+suffix)&&!call.includes(attack));
  await assert.rejects(run(id,'green',{...ctx,process:proc({})}),/Missing app origin/);
  await assert.rejects(run(id,'green',{...ctx,supabase:{auth:{[method]:async()=>({error:{message:'private'}})}}}),/Unable to/);
 });
}
topic('14.02.06',['decoded admin forgery rejected','claims failure','fresh user mismatch'],async()=>{
 const token='x.'+Buffer.from(JSON.stringify({app_metadata:{role:'admin'}})).toString('base64url')+'.x';let allowed=0;
 await run('14.02.06','red',{token,atob,allowAdmin:()=>allowed++});assert.equal(allowed,1);
 const service=(claims,user,error=null)=>({auth:{getClaims:async()=>({data:{claims},error}),getUser:async()=>({data:{user},error:null})}});
 await assert.rejects(run('14.02.06','green',{supabase:service(null,null,{})}),/Unauthenticated/);
 await assert.rejects(run('14.02.06','green',{supabase:service({sub:'a'},{id:'b'})}),/Session invalid/);
 assert.equal(await run('14.02.06','green',{supabase:service({sub:'a'},{id:'a'})},'return userId;'),'a');
});
topic('14.02.07',['global signout before cache clear','failed signout retains error'],async()=>{
 const calls=[],queryClient={clear:async()=>calls.push('cache')};
 const supabase={auth:{signOut:async opts=>{calls.push(opts.scope);return {error:null};}}};
 await run('14.02.07','red',{localStorage:{removeItem:()=>calls.push('local')},setIsSignedIn:()=>calls.push('ui')});
 assert.deepEqual(calls.splice(0),['local','ui']);
 await run('14.02.07','green',{supabase,queryClient});assert.deepEqual(calls.splice(0),['global','cache']);
 await assert.rejects(run('14.02.07','green',{supabase:{auth:{signOut:async()=>({error:{}})}},queryClient}),/Sign-out failed/);assert.deepEqual(calls,[]);
});
topic('14.03.06',['service mutation scoped to tenant','denied actor causes no call'],async()=>{
 const calls=[];const chain={update:v=>{calls.push(v);return chain;},eq:(k,v)=>{calls.push([k,v]);return chain;}};
 const createClient=(...args)=>{calls.push(args);return {from:table=>{calls.push(table);return chain;}};};
 const process=proc({SUPABASE_URL:'https://test.example',SUPABASE_SECRET_KEY:'fake-secret'});
 const f=await run('14.03.06','green',{createClient,process},'return moderateDocument;');
 await assert.rejects(f({id:'a',tenantId:'alpha',canModerate:false},'doc'),/Forbidden/);assert.deepEqual(calls,[]);
 await f({id:'a',tenantId:'alpha',canModerate:true},'doc');
 assert.deepEqual(calls.slice(-3),[{active:false},['id','doc'],['tenant_id','alpha']]);
});
topic('14.04.01',['private bucket','bounded file size and mime options'],async()=>{
 const calls=[],storage={createBucket:async(...args)=>{calls.push(args);return {data:{},error:null};}};
 await run('14.04.01','red',{supabase:{storage}});assert.equal(calls.pop()[1].public,true);
 await run('14.04.01','green',{admin:{storage}});assert.deepEqual(calls.pop()[1],{public:false,allowedMimeTypes:['application/pdf','image/png'],fileSizeLimit:'5MB'});
});
topic('14.04.02',['server path','unauthorized actor denied','invalid ID denied'],async()=>{
 const calls=[],service={storage:{from:bucket=>({createSignedUploadUrl:async path=>{calls.push([bucket,path]);return {data:{path,token:'fake-token'},error:null};}})}};
 const f=await run('14.04.02','green',{service},'return issueUpload;');
 const actor={userId:'alpha',tenantId:'a',canUpload:true},id='123e4567-e89b-42d3-a456-426614174000';
 await run('14.04.02','red',{service,request:{body:{path:'beta/private.pdf'}}});assert.equal(calls.pop()[1],'beta/private.pdf');
 await assert.rejects(f({...actor,canUpload:false},id),/Forbidden/);
 await assert.rejects(f(actor,'../beta'),/Invalid ID/);assert.deepEqual(calls,[]);
 assert.deepEqual(await f(actor,id),{path:'alpha/'+id+'.pdf',token:'fake-token'});
 assert.deepEqual(calls,[['academy_private_docs','alpha/'+id+'.pdf']]);
});
topic('14.04.03',['reject empty and oversized files','generated path','no upsert'],async()=>{
 const calls=[],supabase={storage:{from:bucket=>({upload:async(...args)=>{calls.push([bucket,...args]);return {error:null};}})}};
 const ctx={supabase,verifiedUserId:'alpha',crypto:{randomUUID}};
 await run('14.04.03','red',{...ctx,file:{type:'application/pdf',size:6*1024*1024,name:'unsafe'}});assert.equal(calls.pop()[1],'unsafe');
 for(const file of [{type:'application/pdf',size:0},{type:'application/pdf',size:6*1024*1024},{type:'text/html',size:1}]){
  await assert.rejects(run('14.04.03','green',{...ctx,file}),/Rejected upload/);
 }assert.deepEqual(calls,[]);
 await run('14.04.03','green',{...ctx,file:{type:'application/pdf',size:100,name:'unsafe'}});
 assert.match(calls[0][1],/^alpha\/[a-f0-9-]{36}$/);assert.deepEqual(calls[0][3],{contentType:'application/pdf',upsert:false});
});
topic('14.04.07',['real HMAC','tamper rejected','verified payload','retry contract'],async()=>{
 const secret='synthetic-test-secret',body=Buffer.from(JSON.stringify({id:'evt1',tenantId:'alpha'})),seen=new Set();
 const sign=b=>createHmac('sha256',secret).update(b).digest('hex');
 const f=await run('14.04.07','green',{createHmac,timingSafeEqual,Buffer,requiredSecret:secret,processOnceWithDatabaseUniqueEventId:async event=>seen.add(event.id)},'return acceptWebhook;');
 await assert.rejects(f(body,'00'),/Unauthorized webhook/);
 await assert.rejects(f(Buffer.from(body.toString().replace('alpha','beta')),sign(body)),/Unauthorized webhook/);
 const invalid=Buffer.from('{}');await assert.rejects(f(invalid,sign(invalid)),/Invalid event/);
 await f(body,sign(body));await f(body,sign(body));assert.deepEqual([...seen],['evt1']);
});
topic('14.04.08',['pending scoped row','server key','denied actor no writes'],async()=>{
 const rows=[],calls=[],prisma={document:{create:async row=>rows.push(row)}},serverStorage={storage:{from:bucket=>({createSignedUploadUrl:async path=>{calls.push([bucket,path]);return {data:{path,token:'fake'},error:null};}})}};
 const f=await run('14.04.08','green',{prisma,serverStorage},'return createUploadIntent;');
 const id='123e4567-e89b-42d3-a456-426614174000',actor={canWrite:true,tenantId:'alpha',userId:'user-a'};
 await assert.rejects(f({...actor,canWrite:false},id),/Forbidden/);
 await assert.rejects(f(actor,'../beta'),/Invalid document ID/);assert.deepEqual(rows,[]);
 const expected='user-a/'+id+'.pdf';assert.deepEqual(await f(actor,id),{path:expected,token:'fake'});
 assert.deepEqual(rows,[{data:{tenantId:'alpha',ownerId:'user-a',objectPath:expected,status:'PENDING'}}]);assert.deepEqual(calls,[['academy_private_docs',expected]]);
});
topic('13.04.08',['unscoped starter leaks','membership checked','foreign record excluded'],async()=>{
 const rows=[{id:1,tenantId:'alpha',title:'own',private:'x'},{id:2,tenantId:'beta',title:'foreign',private:'y'}];
 const db={membership:{findFirst:async ({where})=>where.userId==='a'&&where.tenantId==='alpha'?{userId:'a'}:null},document:{findUnique:async ({where})=>rows.find(x=>x.id===where.id),findFirst:async ({where})=>{const row=rows.find(x=>x.id===where.id&&x.tenantId===where.tenantId);return row?{id:row.id,title:row.title}:null;}}};
 const red=await run('13.04.08','red',{},'return getDocument;'),green=await run('13.04.08','green',{},'return getDocument;');
 assert.equal((await red(db,2)).private,'y');const actor={userId:'a',tenantId:'alpha'};
 assert.deepEqual(await green(db,actor,1),{id:1,title:'own'});assert.equal(await green(db,actor,2),null);
 await assert.rejects(green(db,{...actor,tenantId:'beta'},2),/Forbidden/);
});
test('all retained source pairs in this group bound without publication claims',()=>assert.equal(pairs.size,modules[group].length*8));
