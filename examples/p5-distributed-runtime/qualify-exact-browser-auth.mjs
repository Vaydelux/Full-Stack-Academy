import assert from 'node:assert/strict';
import {createClient} from '@supabase/supabase-js';
import {clients,pair,execute,report,ok} from './exact-api-helpers.mjs';
export async function qualifyExactBrowserAuth(context){
 const {origin,key,users,localFetch}=context;clients(context);
 {
  const p=pair('14.02.02','nextjs-ssr-cookie-boundary','ts');
  assert.equal(await execute(p.red,{request:{cookies:{get:()=>({value:'{"isAdmin":true}'})}}}),true);
  const jar=new Map(),store={getAll:()=>[...jar].map(([name,value])=>({name,value})),set:(name,value)=>jar.set(name,value)};
  // Adapter exercises the retained cookie callbacks with real SDK sessions,
  // not the actual @supabase/ssr library or Next.js Proxy.
  const construct=(url,k,options)=>{
   assert.equal(url,origin);assert.equal(k,key);
   const cookie=options.cookies,storage={
    getItem:name=>cookie.getAll().find(c=>c.name===name)?.value??null,
    setItem:(name,value)=>cookie.setAll([{name,value,options:{httpOnly:true}}]),
    removeItem:name=>cookie.setAll([{name,value:'',options:{maxAge:0}}])
   };
   return createClient(url,k,{auth:{storage,persistSession:true,autoRefreshToken:false,detectSessionInUrl:false},global:{fetch:localFetch}});
  };
  const contextVars={cookies:async()=>store,createServerClient:construct,process:{env:{NEXT_PUBLIC_SUPABASE_URL:origin,NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:key}}};
  const factory=await execute(p.green,contextVars,'return serverSupabase;');
  const first=await factory(),signed=ok(await first.auth.signInWithPassword(users[0]),'Real local session login failed');
  assert.ok(signed.user.id&&jar.size);
  const second=await factory();assert.equal(ok(await second.auth.getUser(),'Cookie-backed Auth lookup failed').user.id,signed.user.id);
  jar.clear();const empty=await factory();assert.ok((await empty.auth.getUser()).error);
  report(p,['red forged cookie grants admin','retained cookie callbacks persist real local SDK session','new client verifies identity with Auth','missing session denied'],['real @supabase/ssr cookie chunking, Next.js Proxy and browser refresh tests']);
 }
 {
  const p=pair('14.02.03','pkce-approved-redirects','ts'),calls=[],storageMap=new Map(),storage={getItem:k=>storageMap.get(k)??null,setItem:(k,v)=>storageMap.set(k,v),removeItem:k=>storageMap.delete(k)};
  const client=createClient(origin,key,{auth:{flowType:'pkce',storage,persistSession:true,autoRefreshToken:false,detectSessionInUrl:false},global:{fetch:localFetch}});
  await execute(p.red,{suppliedRedirect:'https://untrusted.invalid',supabase:{auth:{signInWithOAuth:async opts=>{calls.push(opts.options.redirectTo);return {error:null};}}}});
  let authUrl;
  const wrapper={auth:{signInWithOAuth:async opts=>{calls.push(opts.options.redirectTo);const result=await client.auth.signInWithOAuth({...opts,options:{...opts.options,skipBrowserRedirect:true}});authUrl=ok(result,'PKCE initiation failed').url;return result;}}};
  const app='http://127.0.0.1:3000';
  await execute(p.green,{process:{env:{NEXT_PUBLIC_APP_ORIGIN:app}},supabase:wrapper});
  assert.deepEqual(calls,['https://untrusted.invalid',app+'/auth/callback']);
  const u=new URL(authUrl);assert.equal(u.origin,origin);assert.equal(u.searchParams.get('provider'),'google');assert.equal(u.searchParams.get('redirect_to'),app+'/auth/callback');
  assert.ok(u.searchParams.get('code_challenge'));assert.equal(u.searchParams.get('code_challenge_method')?.toLowerCase(),'s256');
  await assert.rejects(execute(p.green,{process:{env:{}},supabase:wrapper}),/Missing app origin/);
  report(p,['red untrusted redirect recorded without contacting provider','real local SDK creates PKCE challenge and approved callback URL','missing origin denied'],['external Google provider, callback exchange, CSRF and real browser']);
 }
}
