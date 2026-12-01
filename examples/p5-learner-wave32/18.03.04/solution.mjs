/** 18.03.04 Tenant keyset pagination. Reference solution; local instructional scope only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes} from 'node:crypto';
import {inspectUpload,issueUploadToken,verifyUploadToken,assetReadAllowed,recordScan,MailOutbox,TenantSearch,WebhookInbox,signWebhook} from '../../p5-integrations/labs.mjs';
import {retry,circuit} from '../../p6-runtime/resilience.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
export const solve=(db,tenant,cursor,limit)=>{assert.ok(Number.isSafeInteger(limit)&&limit>=1&&limit<=25);const q=cursor?db.prepare('SELECT id,created FROM docs WHERE tenant=? AND (created<? OR (created=? AND id>?)) ORDER BY created DESC,id LIMIT ?'):db.prepare('SELECT id,created FROM docs WHERE tenant=? ORDER BY created DESC,id LIMIT ?');return (cursor?q.all(tenant,cursor.created,cursor.created,cursor.id,limit):q.all(tenant,limit)).map(x=>({...x}));};
