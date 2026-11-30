import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {httpFixture} from '../p6-runtime/topic-local-fixture.mjs';
export function devFixture(t){const dir=mkdtempSync(join(tmpdir(),'academy-device-learner-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));return join(dir,'device.db');}
export async function mobile(t,html,fn){assert.equal(process.env.GITHUB_ACTIONS,'true');const {chromium}=createRequire(join(process.env.ACADEMY_BROWSER_ROOT,'package.json'))('playwright'),f=await httpFixture(t,(_q,s)=>{s.setHeader('content-type','text/html');s.end('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">'+html);}),browser=await chromium.launch({headless:true});try{const p=await browser.newPage({viewport:{width:360,height:780},isMobile:true,hasTouch:true});await p.goto(f.origin);await fn(p);}finally{await browser.close();}}
