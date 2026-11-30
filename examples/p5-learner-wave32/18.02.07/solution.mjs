/** 18.02.07 Bounded retries. Reference solution; local instructional scope only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes} from 'node:crypto';
import {inspectUpload,issueUploadToken,verifyUploadToken,assetReadAllowed,recordScan,MailOutbox,TenantSearch,WebhookInbox,signWebhook} from '../../p5-integrations/labs.mjs';
import {retry,circuit} from '../../p6-runtime/resilience.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
export const solve=(m,id,clock)=>{const states=[];for(let i=0;i<3;i++){assert.ok(m.claim(id));const s=m.settle(id,{success:false,retryable:true});states.push(s.status);if(s.status==='pending'){assert.equal(m.claim(id),null);clock(s.nextAt);}}return states;};
