import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {httpFixture} from '../p6-runtime/topic-local-fixture.mjs';
assert.equal(process.env.GITHUB_ACTIONS,'true');
const {chromium}=createRequire(join(process.env.ACADEMY_BROWSER_ROOT,'package.json'))('playwright');
let browser;test.before(async()=>{browser=await chromium.launch({headless:true});});test.after(()=>browser?.close());
export async function page(t,handler){const f=await httpFixture(t,handler),p=await browser.newPage({viewport:{width:360,height:700}});t.after(()=>p.close());await p.goto(f.origin);return {p,f};}
export const html=(res,body)=>{res.setHeader('content-type','text/html');res.end('<!doctype html><meta name="viewport" content="width=device-width">'+body);};
