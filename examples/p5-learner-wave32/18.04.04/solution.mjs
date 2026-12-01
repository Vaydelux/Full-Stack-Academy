/** 18.04.04 Normalize provider responses. Reference solution; local instructional scope only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes} from 'node:crypto';
import {inspectUpload,issueUploadToken,verifyUploadToken,assetReadAllowed,recordScan,MailOutbox,TenantSearch,WebhookInbox,signWebhook} from '../../p5-integrations/labs.mjs';
import {retry,circuit} from '../../p6-runtime/resilience.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
export const solve=async request=>{const r=await request('/');if(!r.ok)throw Error('provider-rejected');const x=await r.json();assert.equal(typeof x.externalId,'string');assert.ok(['accepted','rejected'].includes(x.status));return {id:x.externalId,state:x.status};};
