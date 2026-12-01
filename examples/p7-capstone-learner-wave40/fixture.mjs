import {createRequire} from 'node:module';
import {join} from 'node:path';
import {httpFixture} from '../p6-runtime/topic-local-fixture.mjs';
export async function page(t,html,fn){const {chromium}=createRequire(join(process.env.ACADEMY_BROWSER_ROOT,'package.json'))('playwright'),f=await httpFixture(t,(_q,s)=>{s.setHeader('content-type','text/html');s.end('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">'+html);}),browser=await chromium.launch({headless:true});try{const p=await browser.newPage({viewport:{width:390,height:844}});await p.goto(f.origin);await fn(p);}finally{await browser.close();}}
