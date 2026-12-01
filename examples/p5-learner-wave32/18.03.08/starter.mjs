/** 18.03.08 Authenticated HTTP search. Edit this file; intentionally unsafe or incomplete baseline. */
import assert from 'node:assert/strict';
import {createHash,randomBytes} from 'node:crypto';
import {inspectUpload,issueUploadToken,verifyUploadToken,assetReadAllowed,recordScan,MailOutbox,TenantSearch,WebhookInbox,signWebhook} from '../../p5-integrations/labs.mjs';
import {retry,circuit} from '../../p6-runtime/resilience.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
export const solve=(db,req,res)=>{const q=new URL(req.url,'http://local').searchParams.get('q');res.writeHead(200,{'content-type':'application/json'}).end(JSON.stringify(db.prepare('SELECT id,title FROM f WHERE f MATCH ? ORDER BY id').all(q)));};
