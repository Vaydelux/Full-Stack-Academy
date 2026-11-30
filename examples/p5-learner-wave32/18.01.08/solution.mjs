/** 18.01.08 File plus metadata pipeline. Reference solution; local instructional scope only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes} from 'node:crypto';
import {inspectUpload,issueUploadToken,verifyUploadToken,assetReadAllowed,recordScan,MailOutbox,TenantSearch,WebhookInbox,signWebhook} from '../../p5-integrations/labs.mjs';
import {retry,circuit} from '../../p6-runtime/resilience.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
export const solve=({db,path,input,outcome,actor})=>{inspectUpload(input);writeFileSync(path,input.bytes);const asset=recordScan({tenantId:actor.tenantId,ownerId:actor.userId,status:'quarantined'},outcome);db.prepare('INSERT INTO asset VALUES(?,?)').run('one',asset.status);return assetReadAllowed(asset,actor)?readFileSync(path):null;};
