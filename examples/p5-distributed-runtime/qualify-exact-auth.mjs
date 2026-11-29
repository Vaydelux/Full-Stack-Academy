import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import {clients,login,synthetic,pair,execute,report,ok,no} from './exact-api-helpers.mjs';
function codeFor(secret){
 const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';let bits=0,value=0;const bytes=[];
 for(const ch of secret.toUpperCase().replace(/=+$/,'')){const n=alphabet.indexOf(ch);assert.ok(n>=0,'Invalid synthetic TOTP encoding');value=(value<<5)|n;bits+=5;if(bits>=8){bits-=8;bytes.push((value>>>bits)&255);}}
 const counter=Buffer.alloc(8);counter.writeBigUInt64BE(BigInt(Math.floor(Date.now()/30000)));
 const h=createHmac('sha1',Buffer.from(bytes)).update(counter).digest(),offset=h[h.length-1]&15;
 return String((h.readUInt32BE(offset)&0x7fffffff)%1000000).padStart(6,'0');
}
export async function qualifyExactAuth(context){
 const make=clients(context),a=make(),b=make();
 await login(a,context.users[0]);await login(b,context.users[1]);
 {
  const p=pair('14.02.01','signup-verification-state','ts'),redUser=synthetic(),greenUser=synthetic();
  let navigated=false,redSession;
  const redClient=make();
  await execute(p.red,{...redUser,supabase:{auth:{signUp:async u=>{const result=await redClient.auth.signUp(u);assert.ok(!result.error,'Red signup failed');redSession=result.data.session;return result;}}},window:{location:{assign:()=>{navigated=true;}}}});
  assert.equal(navigated,true);
  const greenClient=make(),state=await execute(p.green,{...greenUser,supabase:greenClient});
  const actual=ok(await greenClient.auth.getSession(),'Signup session unavailable').session;
  assert.equal(redSession,null,'Confirmation-enabled signup must be pending');assert.equal(actual,null,'Unconfirmed signup must not have a session');assert.equal(state.state,'verify-email');
  if(actual)assert.equal(state.userId,actual.user.id);else no(await greenClient.auth.getUser(),'Unconfirmed signup authenticated');
  no(await make().auth.signInWithPassword({email:greenUser.email,password:'incorrect-synthetic-password'}),'Wrong password accepted');
  report(p,['actual signup red navigates on user response','green state matches actual session','wrong password denied','red session present='+Boolean(redSession)],['Mailpit confirmation and expired link with confirmation-enabled configuration; browser route protection']);
 }
 {
  const p=pair('14.02.04','mfa-enrollment-and-verify','ts');
  let redFactor;
  const wrapRed={auth:{mfa:{enroll:async opts=>{const result=await b.auth.mfa.enroll(opts);redFactor=ok(result,'Red enrollment failed').id;return result;}}}};
  assert.equal(await execute(p.red,{supabase:wrapRed},'return mfaVerified;'),true);
  assert.equal(ok(await b.auth.mfa.getAuthenticatorAssuranceLevel(),'Assurance lookup failed').currentLevel,'aal1');
  ok(await b.auth.mfa.unenroll({factorId:redFactor}),'Unverified factor removal failed');
  async function attempt(client,valid){
   let enrolled;
   const mfa={
    enroll:async opts=>{const result=await client.auth.mfa.enroll(opts);enrolled=ok(result,'Enrollment failed');return result;},
    challenge:opts=>client.auth.mfa.challenge(opts),
    verify:opts=>{assert.ok(enrolled?.totp?.secret,'Enrollment secret missing');const correct=codeFor(enrolled.totp.secret);const wrong=String((Number(correct)+1)%1000000).padStart(6,'0');return client.auth.mfa.verify({...opts,code:valid?correct:wrong});},
    getAuthenticatorAssuranceLevel:()=>client.auth.mfa.getAuthenticatorAssuranceLevel()
   };
   const run=()=>execute(p.green,{supabase:{auth:{mfa}},submittedTotpCode:'harness-supplied'});
   if(valid){await run();assert.equal(ok(await client.auth.mfa.getAuthenticatorAssuranceLevel(),'AAL2 lookup failed').currentLevel,'aal2');}
   else{await assert.rejects(run,/MFA verification failed/);assert.equal(ok(await client.auth.mfa.getAuthenticatorAssuranceLevel(),'AAL1 lookup failed').currentLevel,'aal1');}
   ok(await client.auth.mfa.unenroll({factorId:enrolled.id}),'Factor removal failed');
  }
  await attempt(a,false);await attempt(b,true);
  report(p,['real red enrollment without AAL2','real invalid TOTP denied','real valid TOTP upgrades AAL2','factor removal'],['browser recovery and anti-lockout policy; stale challenge and recovery flows']);
 }
}
