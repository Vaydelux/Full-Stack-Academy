/** 18.04.08 Signed durable webhook receipt. Reference solution; local instructional scope only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes} from 'node:crypto';
import {inspectUpload,issueUploadToken,verifyUploadToken,assetReadAllowed,recordScan,MailOutbox,TenantSearch,WebhookInbox,signWebhook} from '../../p5-integrations/labs.mjs';
import {retry,circuit} from '../../p6-runtime/resilience.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
export const solve=async (db,inbox,args,req,res)=>{try{const bytes=await body(req),event=inbox.accept({...args,body:bytes,signature:req.headers['x-fixture-signature']});db.prepare('INSERT INTO inbox VALUES(?) ON CONFLICT DO NOTHING').run(event.id);res.writeHead(200).end();}catch{res.writeHead(401).end();}};
