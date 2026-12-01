import {createRequire} from 'node:module';import {join} from 'node:path';
export {React,render,screen,cleanup,userEvent,Settings} from '../p6-learner-infra-wave38/react.mjs';
export {httpFixture} from '../p6-runtime/topic-local-fixture.mjs';
export const testingRequire=createRequire(join(process.env.ACADEMY_TESTING_ROOT,'package.json'));
export function deferred(){let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});return {promise,resolve,reject};}
export async function withBrowser(t,fn){const {chromium}=createRequire(join(process.env.ACADEMY_BROWSER_ROOT,'package.json'))('playwright'),b=await chromium.launch({headless:true});try{const p=await b.newPage({viewport:{width:320,height:400},reducedMotion:'reduce'});await fn(p);}finally{await b.close();}}
