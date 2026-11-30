/** 18.03.08 Authenticated HTTP search. Reference solution; local instructional scope only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes} from 'node:crypto';
import {inspectUpload,issueUploadToken,verifyUploadToken,assetReadAllowed,recordScan,MailOutbox,TenantSearch,WebhookInbox,signWebhook} from '../../p5-integrations/labs.mjs';
import {retry,circuit} from '../../p6-runtime/resilience.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
export const solve=(db,req,res)=>{const tenant=new Map([['Bearer alpha','alpha'],['Bearer beta','beta']]).get(req.headers.authorization);if(!tenant){res.writeHead(401).end();return;}try{const q=new URL(req.url,'http://local').searchParams.get('q');assert.ok(q&&q.length<=100);const rows=db.prepare('SELECT id,title FROM f WHERE f MATCH ? AND tenant=? ORDER BY id').all(q,tenant);res.writeHead(200,{'content-type':'application/json'}).end(JSON.stringify(rows));}catch{res.writeHead(400).end();}};
