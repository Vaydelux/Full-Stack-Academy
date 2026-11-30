import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {verifyRemainingProjection,remainingReceiptPath,remainingIds} from './remaining-persistence-provenance-wave28.mjs';
import {assertP1Checkout} from './p1-publication-review.mjs';
const [engine,shard]=process.argv.slice(2);assert.ok(['0','1','2'].includes(shard));const ids=remainingIds.filter((_,i)=>i%3===Number(shard));
const root=fileURLToPath(new URL('../',import.meta.url)),require=createRequire(import.meta.url),mode=engine;
assert.ok(['chromium','firefox'].includes(mode));const read=p=>readFileSync(join(root,p),'utf8'),head=assertP1Checkout(root,{reviewOnly:true,expectedHead:process.env.GITHUB_SHA}),receipt=JSON.parse(read(remainingReceiptPath)),rows=[];
verifyRemainingProjection(receipt,read);
const {chromium,firefox}=createRequire(join(process.env.ACADEMY_BROWSER_ROOT,'package.json'))('playwright');
process.env.NODE_ENV='production';process.env.NEXT_TELEMETRY_DISABLED='1';
const server=createServer();let app,browser,context;
try{try{
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
 const port=server.address().port,base='http://127.0.0.1:'+port;app=require('next')({dev:false,dir:root,hostname:'127.0.0.1',port});await app.prepare();server.on('request',app.getRequestHandler());
 browser=await (mode==='chromium'?chromium:firefox).launch();context=await browser.newContext({reducedMotion:'reduce'});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const id of ids){
  for(const viewport of [{width:320,height:780},{width:812,height:375},{width:1440,height:900}]){
   await page.setViewportSize(viewport);assert.equal((await page.goto(base+'/learn/'+id+'?academyViewport='+viewport.width,{waitUntil:'domcontentloaded'}))?.status(),200);
   await page.getByText('Automated-qualified release.',{exact:true}).waitFor();assert.ok(!((await page.content()).includes(process.env.ACADEMY_CLIENT_CANARY)),'Synthetic credential appeared in rendered route');
   await page.getByRole('heading',{name:'Hosted instructor acceptance',exact:true}).waitFor();
   assert.equal(await page.locator('meta[name="robots"][content*="noindex"]').count(),0);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.body.scrollWidth<=innerWidth));
  }
  const completion=page.getByRole('region',{name:'Lesson completion'}),button=completion.getByRole('button',{name:'Mark complete',exact:true});await completion.waitFor();assert.ok(await button.isDisabled());
  const quiz=page.getByRole('region',{name:'Practice knowledge check'});await quiz.waitFor();
  const text=readFileSync(join(root,'src/content/lessons',id+'.mdx'),'utf8'),answer=Number(text.match(/correctIndex=\{([0-3])\}/)?.[1]);assert.ok(Number.isInteger(answer));
  await quiz.getByRole('radio').nth(answer).check();await quiz.getByRole('button',{name:'Check answer'}).click();
  await completion.getByText(/Knowledge check passed/).waitFor();assert.ok(await button.isDisabled());
  const boxes=completion.getByRole('checkbox');assert.equal(await boxes.count(),3);for(let i=0;i<3;i++)await boxes.nth(i).check();
  await button.click();await completion.getByRole('button',{name:'Completed',exact:true}).waitFor();
  await page.reload({waitUntil:'domcontentloaded'});await page.getByRole('region',{name:'Lesson completion'}).getByRole('button',{name:'Completed',exact:true}).waitFor();
  rows.push({id,viewports:3,completionPersisted:true,selfAssessed:true,hostedLabelVisible:true});
 }
 assert.deepEqual(errors,[]);assertP1Checkout(root,{reviewOnly:true,expectedHead:head});verifyRemainingProjection(receipt,read);
 writeFileSync(join(process.env.RUNNER_TEMP,'persistence-wave28-browser.json'),JSON.stringify({commit:head,browser:mode,shard,projection:receipt.finalProjection,topics:rows,qualificationOnly:true,applicable:false,publicationApproved:false},null,2)+'\n',{flag:'wx'});
 console.log('Detached persistence adoption-shape browser passed: '+mode);
}finally{await context?.close();await browser?.close();if(server.listening)await new Promise(resolve=>{server.close(resolve);server.closeAllConnections();});await app?.close();}
}catch(error){console.error('Browser qualification failed:',error);process.exitCode=1;}
