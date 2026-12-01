/** 24.04.08 Pending sync after acknowledgment — local reference; synthetic fixtures only. */
import assert from 'node:assert/strict';
import {randomBytes,createCipheriv,verify} from 'node:crypto';
import {resolve,relative,sep,isAbsolute} from 'node:path';
import {bridgeAllowed,desktopAllowed} from '../../p7-platforms/labs.mjs';
import {openDevice} from '../../p7-runtime/device.mjs';
export const solve=(db,ids)=>{for(const id of ids)db.prepare("UPDATE queue SET status='acked' WHERE id=?").run(id);return db.prepare("SELECT id FROM queue WHERE status='pending' ORDER BY id").all().map(x=>x.id);};
