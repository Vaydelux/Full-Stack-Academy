/** 18.02.08 Email delivery state. Reference solution; local instructional scope only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes} from 'node:crypto';
import {inspectUpload,issueUploadToken,verifyUploadToken,assetReadAllowed,recordScan,MailOutbox,TenantSearch,WebhookInbox,signWebhook} from '../../p5-integrations/labs.mjs';
import {retry,circuit} from '../../p6-runtime/resilience.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
export const solve=async (m,id,request)=>{const j=m.claim(id);if(!j)return null;const r=await request('/send',{method:'POST',body:JSON.stringify(j.payload)});return m.settle(id,{success:r.status===202,retryable:r.status>=500});};
