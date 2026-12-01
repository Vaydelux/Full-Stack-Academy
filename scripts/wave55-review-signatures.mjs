import assert from 'node:assert/strict';
import {createPublicKey,verify,createHash} from 'node:crypto';
export const domains=['reference','semantic','runtime','editorial','accessibility','security'];
const hex=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v),id=v=>typeof v==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9_.:@-]{0,127}$/.test(v);
const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString()===v;
export const sha256=b=>createHash('sha256').update(b).digest('hex');
export function canonical(v){if(v===null||typeof v==='boolean'||typeof v==='string')return JSON.stringify(v);if(typeof v==='number'&&Number.isSafeInteger(v))return JSON.stringify(v);if(Array.isArray(v))return '['+v.map(canonical).join(',')+']';if(v&&Object.getPrototypeOf(v)===Object.prototype)return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}';throw Error('invalid canonical value');}
const payloadFields=['schemaVersion','repository','topicId','reviewRevision','domain','reviewerId','decision','evidenceSha256','issuedAt','expiresAt','nonce'].sort();
function exact(o,keys){return !!o&&Object.getPrototypeOf(o)===Object.prototype&&Object.keys(o).sort().join('|')===[...keys].sort().join('|');}
export function revision(packet){return sha256(canonical(packet));}
export function signedBytes(payload){return Buffer.from('academy-independent-review/v1\n'+canonical(payload),'utf8');}
export function evaluate({packet,approvals,trust,now,authenticatedEvidence}) {
 const failures=[]; const accepted=new Map(),nonces=new Set();
 const fail=(code,domain=null)=>failures.push({code,domain});
 if(!date(now))return {eligible:false,accepted:[],failures:[{code:'invalid-clock',domain:null}]};
 if(!exact(packet,['schemaVersion','repository','topicId','manuscriptSha256','contentRevision','assessmentRevision','referenceRevision','runtimeRevision','authorIds','requiredDomains'])||packet.schemaVersion!==1||packet.repository!=='Vaydelux/Full-Stack-Academy'||!/^\d{2}\.\d{2}\.\d{2}$/.test(packet.topicId)||!['manuscriptSha256','contentRevision','assessmentRevision','referenceRevision','runtimeRevision'].every(k=>hex(packet[k]))||!Array.isArray(packet.authorIds)||!packet.authorIds.length||!packet.authorIds.every(id)||new Set(packet.authorIds).size!==packet.authorIds.length||canonical(packet.requiredDomains)!==canonical(domains))return {eligible:false,accepted:[],failures:[{code:'invalid-packet',domain:null}]};
 if(!exact(trust,['schemaVersion','repository','reviewers'])||trust.schemaVersion!==1||trust.repository!==packet.repository||!Array.isArray(trust.reviewers)||!Array.isArray(approvals)||!Array.isArray(authenticatedEvidence))return {eligible:false,accepted:[],failures:[{code:'invalid-trust-input',domain:null}]};
 const keys=new Map(),fingerprints=new Set();
 for(const k of trust.reviewers){
  try{assert.ok(exact(k,['id','publicKeyPem','domains','validFrom','validUntil','revokedAt']));assert.ok(id(k.id)&&!keys.has(k.id)&&date(k.validFrom)&&date(k.validUntil)&&k.validFrom<k.validUntil&&(k.revokedAt===null||date(k.revokedAt)));assert.ok(Array.isArray(k.domains)&&k.domains.length&&new Set(k.domains).size===k.domains.length&&k.domains.every(d=>domains.includes(d)));const key=createPublicKey(k.publicKeyPem);assert.equal(key.asymmetricKeyType,'ed25519');const fp=sha256(key.export({type:'spki',format:'der'}));assert.ok(!fingerprints.has(fp));fingerprints.add(fp);keys.set(k.id,{...k,key});}catch{return {eligible:false,accepted:[],failures:[{code:'invalid-reviewer-registry',domain:null}]};}
 }
 const rev=revision(packet),authors=new Set(packet.authorIds),proofs=new Set();
 for(const e of authenticatedEvidence){if(!exact(e,['sha256','topicId','reviewRevision','domain'])||!hex(e.sha256)||e.topicId!==packet.topicId||e.reviewRevision!==rev||!domains.includes(e.domain)){fail('invalid-authenticated-evidence');continue;}const k=e.domain+':'+e.sha256;if(proofs.has(k))fail('duplicate-evidence',e.domain);proofs.add(k);}
 for(const row of approvals){let d=null;
  try{if(!exact(row,['payload','signature']))throw Error('invalid-envelope');const p=row.payload;d=domains.includes(p?.domain)?p.domain:null;if(!exact(p,payloadFields)||p.schemaVersion!==1||p.repository!==packet.repository||p.topicId!==packet.topicId||p.reviewRevision!==rev||!d||!id(p.reviewerId)||!hex(p.evidenceSha256)||!id(p.nonce)||!date(p.issuedAt)||!date(p.expiresAt)||p.issuedAt>=p.expiresAt||!['approve','reject'].includes(p.decision))throw Error('payload-mismatch');
   const k=keys.get(p.reviewerId);if(!k||!k.domains.includes(d))throw Error('reviewer-not-authorized');if(authors.has(p.reviewerId))throw Error('self-review');if(k.revokedAt!==null&&k.revokedAt<=now)throw Error('reviewer-revoked');if(p.issuedAt<k.validFrom||p.issuedAt>=k.validUntil||now>=k.validUntil||p.issuedAt>now||p.expiresAt<=now||p.expiresAt>k.validUntil)throw Error('review-time-invalid');
   if(typeof row.signature!=='string'||! /^[A-Za-z0-9_-]{86}$/.test(row.signature))throw Error('invalid-signature-encoding');const sig=Buffer.from(row.signature,'base64url');if(sig.length!==64||sig.toString('base64url')!==row.signature||!verify(null,signedBytes(p),k.key,sig))throw Error('signature-invalid');
   if(!proofs.has(d+':'+p.evidenceSha256))throw Error('evidence-not-authenticated');if(nonces.has(p.nonce))throw Error('nonce-replay');nonces.add(p.nonce);
   if(p.decision!=='approve')throw Error('explicit-rejection');if(accepted.has(d))throw Error('duplicate-domain');accepted.set(d,p.reviewerId);
  }catch(e){fail(e.message,d);}
 }
 for(const d of domains)if(!accepted.has(d))fail('missing-approval',d);
 if(new Set(accepted.values()).size<2)fail('independent-reviewer-quorum');
 if(accepted.has('security')&&accepted.get('security')===accepted.get('runtime'))fail('security-runtime-separation','security');
 return {eligible:failures.length===0,accepted:[...accepted].map(([domain,reviewerId])=>({domain,reviewerId})),failures};
}
