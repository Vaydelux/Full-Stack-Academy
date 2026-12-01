import assert from 'node:assert/strict';
import {createClient} from '@supabase/supabase-js';
import {clients,login,pair,execute,report,ok,no,synthetic} from './exact-api-helpers.mjs';
export async function qualifyExactArchitecture(context){
 const {db,admin,origin,key,users}=context,make=clients(context),a=make(),b=make();
 const aid=await login(a,users[0]),bid=await login(b,users[1]);
 // The browser constructor is an injected boundary in this Node suite; actual
 // network queries use the pinned SDK. Never pass admin key to a browser.
 const env={NEXT_PUBLIC_SUPABASE_URL:origin,NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:key,NEXT_PUBLIC_SUPABASE_SECRET_KEY:'synthetic-privileged-placeholder'};
 const browser=(url,k)=>{assert.equal(url,origin);assert.equal(k,key);return make();};
 const privileged=(url,k)=>{assert.equal(url,origin);assert.equal(k,'synthetic-privileged-placeholder');return admin;};
 const count=async c=>{const result=await c.from('academy_runtime_documents').select('id');return result;};
 await db.query("INSERT INTO public.academy_runtime_documents VALUES (gen_random_uuid(),$1,'a'),(gen_random_uuid(),$2,'b')",[aid,bid]);
 for(const [id,slug] of [['14.01.01','supabase-product-boundaries'],['14.01.03','supabase-publishable-keys']]){
  const p=pair(id,slug,'ts');
  const red=await execute(p.red,{createClient:privileged,url:origin,secretKey:'synthetic-privileged-placeholder',process:{env}},id==='14.01.01'?'return sharedClient;':'return client;');
  assert.equal(ok(await count(red),'Privileged read failed').length,2);
  const green=await execute(p.green,{createBrowserClient:browser,process:{env}},id==='14.01.01'?'return browserSupabase();':'return client;');
  const before=await count(green);assert.ok(before.error||before.data.length===0);
  await login(green,users[0]);assert.equal(ok(await count(green),'Authenticated read failed').length,1);
  await assert.rejects(execute(p.green,{createBrowserClient:browser,process:{env:{}}},id==='14.01.01'?'return browserSupabase();':'return client;'),/config/i);
  report(p,['red privileged client sees both rows','green public key anonymous access denied','real authenticated RLS returns own row','missing public config fails'],['actual @supabase/ssr browser bundle and secret scan']);
 }
 {
  const p=pair('14.01.02','isolate-supabase-environments','ts');
  assert.equal(await execute(p.red,{process:{env:{}}},'return supabaseUrl;'),'https://production-project.supabase.co');
  const run=env=>execute(p.green,{process:{env}},'return requireTestProjectUrl();');
  await assert.rejects(run({}),/required/);await assert.rejects(run({SUPABASE_TEST_URL:origin}),/approval/);
  await assert.rejects(run({SUPABASE_TEST_URL:'file:///etc/passwd',ACADEMY_TEST_PROJECT_APPROVED:'YES'}),/Invalid/);
  assert.equal(await run({SUPABASE_TEST_URL:origin,ACADEMY_TEST_PROJECT_APPROVED:'YES'}),origin+'/');
  report(p,['exact red production fallback without network request','green missing config and approval denied','non-HTTP protocol denied','approved local endpoint'],['independent project reference allowlist and remote credential isolation']);
 }
 {
  const p=pair('14.01.06','direct-vs-pooled-supabase','ts');
  const e={DATABASE_URL:'postgres://synthetic-pool.invalid/test',DATABASE_DIRECT_URL:'postgres://synthetic-direct.invalid/test',DATABASE_POOL_URL:'postgres://synthetic-pool.invalid/test'};
  assert.deepEqual(await execute(p.red,{process:{env:e}},'return [migrationConnection,runtimeConnection];'),[e.DATABASE_URL,e.DATABASE_URL]);
  assert.deepEqual(await execute(p.green,{process:{env:e}},'return databaseConnections;'),{migration:e.DATABASE_DIRECT_URL,runtime:e.DATABASE_POOL_URL});
  await assert.rejects(execute(p.green,{process:{env:{DATABASE_POOL_URL:e.DATABASE_POOL_URL}}},'return databaseConnections;'),/DATABASE_DIRECT_URL missing/);
  const actual=(await db.query("SELECT current_database() AS db, current_setting('max_connections')::int AS cap")).rows[0];assert.equal(actual.db,'postgres');assert.ok(actual.cap>0);
  report(p,['exact endpoint separation','missing migration endpoint denied','local database capacity observed'],['actual session and transaction pooler, TLS and load testing']);
 }
 {
  const p=pair('14.01.07','free-tier-production-readiness','ts');
  assert.equal(await execute(p.red,{},'return readyForProduction;'),true);assert.equal(await execute(p.green,{},'return readyForProduction;'),false);
  const check=await execute(p.green,{},'return productionReady;'),all={backupRestoreTested:true,monitored:true,budgetAlerts:true,securityReview:true,capacityTested:true};
  assert.equal(check(all),true);for(const field of Object.keys(all))assert.equal(check({...all,[field]:false}),false);
  report(p,['red unconditional production approval','green refuses missing readiness','each missing evidence flag independently blocks'],['actual backup monitoring budget security and capacity evidence; logic only']);
 }
 {
  const p=pair('14.02.05','safe-auth-email-redirects','ts'),user=synthetic();
  ok(await admin.auth.admin.createUser({...user,email_confirm:true}),'Reset fixture user creation failed');
  const calls=[];
  const wrap={auth:{resetPasswordForEmail:async(email,options)=>{calls.push(options.redirectTo);return make().auth.resetPasswordForEmail(email,options);}}};
  // Do not execute a foreign redirect request; observe red argument via a recorder.
  await execute(p.red,{email:user.email,request:{query:{redirectTo:'https://untrusted.invalid'}},supabase:{auth:{resetPasswordForEmail:async(_email,opts)=>{calls.push(opts.redirectTo);return {error:null};}}}});
  const appOrigin='http://127.0.0.1:3000';
  await execute(p.green,{email:user.email,process:{env:{NEXT_PUBLIC_APP_ORIGIN:appOrigin}},supabase:wrap});
  assert.deepEqual(calls,['https://untrusted.invalid',appOrigin+'/auth/update-password']);
  await assert.rejects(execute(p.green,{email:user.email,process:{env:{}},supabase:wrap}),/Missing app origin/);
  report(p,['red caller-controlled redirect captured without network','green real local reset request uses approved app origin','missing configuration denied'],['Mailpit link redemption, expired link, and actual browser callback']);
 }
}
