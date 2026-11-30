/** 15.03.05 File input constraints. Reference solution, partial local acceptance only. */
import assert from 'node:assert/strict';
import {createHash,randomBytes,createHmac,timingSafeEqual,verify} from 'node:crypto';
import {policy,op,editor} from '../../p7-runtime/topic-security-fixture.mjs';
import {body} from '../../p6-runtime/topic-local-fixture.mjs';
import {frames} from '../fixture.mjs';
export const solve=(name,bytes)=>/^[a-z0-9-]+[.]pdf$/.test(name)&&Buffer.isBuffer(bytes)&&bytes.length>=5&&bytes.length<=1024&&bytes.subarray(0,5).toString()==='%PDF-';
