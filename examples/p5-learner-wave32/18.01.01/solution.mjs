/** 18.01.01 Bounded upload handler. Reference solution; local instructional scope only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes} from 'node:crypto';
import {inspectUpload,issueUploadToken,verifyUploadToken,assetReadAllowed,recordScan,MailOutbox,TenantSearch,WebhookInbox,signWebhook} from '../../p5-integrations/labs.mjs';
import {retry,circuit} from '../../p6-runtime/resilience.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
export const solve=async (req,res)=>{try{const bytes=await body(req,1024);inspectUpload({filename:'sample.pdf',declaredType:req.headers['content-type'],bytes,maxBytes:1024});res.writeHead(201);}catch{res.writeHead(400);}res.end();};
