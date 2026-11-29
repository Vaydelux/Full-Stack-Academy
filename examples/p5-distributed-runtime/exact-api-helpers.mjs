import assert from 'node:assert/strict';
import {createClient} from '@supabase/supabase-js';
import {randomUUID,randomBytes} from 'node:crypto';
export {pair,execute} from '../p4-runtime/prisma/topic-data/setup-pair.mjs';
export const report=(p,checks,remaining)=>console.log('API_TOPIC '+JSON.stringify({id:p.id,sourceDigest:p.sourceDigest,checks,remaining,publicationApproved:false}));
export function ok(result,message){assert.ok(!result.error,message);return result.data;}
export function no(result,message){assert.ok(result.error,message);}
export function clients({origin,key,localFetch}){
 assert.equal(process.env.ACADEMY_DISPOSABLE_SUPABASE_RUNNER,'YES');
 assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(origin,'http://127.0.0.1:54321');
 return ()=>createClient(origin,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{fetch:localFetch}});
}
export async function login(client,user){
 const data=ok(await client.auth.signInWithPassword(user),'Synthetic login failed');
 assert.ok(data.session&&data.user?.id);const verified=ok(await client.auth.getUser(),'Identity verification failed');assert.equal(verified.user.id,data.user.id);
 await client.realtime.setAuth(data.session.access_token);return data.user.id;
}
export const synthetic=()=>({email:'academy-'+randomUUID()+'@example.test',password:randomBytes(24).toString('hex')});
export function deadline(p,ms=12000){let timer;return Promise.race([p,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Local service deadline exceeded')),ms);})]).finally(()=>clearTimeout(timer));}
export function join(channel){return deadline(new Promise(resolve=>channel.subscribe((status,error)=>{if(['SUBSCRIBED','CHANNEL_ERROR','TIMED_OUT','CLOSED'].includes(status))resolve({status,error});})));}
export function deniedJoin(result){assert.equal(result.status,'CHANNEL_ERROR');assert.match(result.error?.message??'',/unauthorized|do not have permissions|not authorized/i);}
export async function eventually(check,ms=12000){const end=Date.now()+ms;while(Date.now()<end){if(await check())return;await new Promise(r=>setTimeout(r,200));}throw Error('Expected local state not observed');}
