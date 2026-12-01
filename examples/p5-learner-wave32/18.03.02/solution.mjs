/** 18.03.02 Trigram postings. Reference solution; local instructional scope only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes} from 'node:crypto';
import {inspectUpload,issueUploadToken,verifyUploadToken,assetReadAllowed,recordScan,MailOutbox,TenantSearch,WebhookInbox,signWebhook} from '../../p5-integrations/labs.mjs';
import {retry,circuit} from '../../p6-runtime/resilience.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
export const solve=(db,term)=>{const s=term.toLowerCase(),grams=[...new Set(Array.from({length:Math.max(0,s.length-2)},(_,i)=>s.slice(i,i+3)))];if(!grams.length)return [];const q=db.prepare('SELECT doc FROM gram WHERE term=?');return q.all(grams[0]).map(x=>x.doc).filter(id=>grams.every(g=>q.all(g).some(x=>x.doc===id)));};
