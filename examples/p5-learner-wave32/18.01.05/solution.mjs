/** 18.01.05 Bounded resize geometry. Reference solution; local instructional scope only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes} from 'node:crypto';
import {inspectUpload,issueUploadToken,verifyUploadToken,assetReadAllowed,recordScan,MailOutbox,TenantSearch,WebhookInbox,signWebhook} from '../../p5-integrations/labs.mjs';
import {retry,circuit} from '../../p6-runtime/resilience.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
export const solve=(w,h,max)=>{assert.ok([w,h,max].every(n=>Number.isSafeInteger(n)&&n>0)&&w*h<=40000000);const s=Math.min(1,max/Math.max(w,h));return [Math.round(w*s),Math.round(h*s)];};
