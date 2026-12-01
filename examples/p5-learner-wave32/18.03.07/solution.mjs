/** 18.03.07 Aggregated query telemetry. Reference solution; local instructional scope only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes} from 'node:crypto';
import {inspectUpload,issueUploadToken,verifyUploadToken,assetReadAllowed,recordScan,MailOutbox,TenantSearch,WebhookInbox,signWebhook} from '../../p5-integrations/labs.mjs';
import {retry,circuit} from '../../p6-runtime/resilience.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
export const solve=(db,tenant,day,query)=>{const digest=createHash('sha256').update(query).digest('hex');return db.prepare('INSERT INTO analytics VALUES(?,?,?,1) ON CONFLICT(day,tenant,query_hash) DO UPDATE SET count=count+1').run(day,tenant,digest).changes;};
