/** 18.04.06 Versioned contract normalization. Reference solution; local instructional scope only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes} from 'node:crypto';
import {inspectUpload,issueUploadToken,verifyUploadToken,assetReadAllowed,recordScan,MailOutbox,TenantSearch,WebhookInbox,signWebhook} from '../../p5-integrations/labs.mjs';
import {retry,circuit} from '../../p6-runtime/resilience.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
export const solve=x=>{assert.ok([1,2].includes(x.version));assert.equal(typeof x.id,'string');const label=x.version===1?x.name:x.label;assert.equal(typeof label,'string');return {id:x.id,label};};
