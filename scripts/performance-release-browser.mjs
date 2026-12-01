import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url)),require=createRequire(import.meta.url);
assert.equal(process.env.ACADEMY_PERFORMANCE_REVIEW,'YES');assert.equal(process.env.GITHUB_ACTIONS,'true');
const mode=process.argv[2];assert.ok(['chromium','firefox'].includes(mode));
const f=JSON.parse(readFileSync(join(process.env.RUNNER_TEMP,'performance-release-rehearsal.json'),'utf8'));assert.equal(f.commit,process.env.GITHUB_SHA);assert.equal(f.target,418);assert.equal(f.publicationApproved,false);
const catalog=JSON.parse(readFileSync(join(root,'data/curriculum.json'),'utf8'));
const {chromium,firefox}=createRequire(join(process.env.ACADEMY_BROWSER_ROOT,'package.json'))('playwright');
process.env.NODE_ENV='production';process.env.NEXT_TELEMETRY_DISABLED='1';
const server=createServer();let app,browser,context;const rows=[];
try{try{
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
 const port=server.address().port,base='http://127.0.0.1:'+port;app=require('next')({dev:false,dir:root,hostname:'127.0.0.1',port});await app.prepare();server.on('request',app.getRequestHandler());
 browser=await (mode==='chromium'?chromium:firefox).launch();context=await browser.newContext({reducedMotion:'reduce'});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const id of f.topics){
  const t=catalog.lessons.find(t=>t.id===id);
  for(const viewport of [{width:320,height:780},{width:812,height:375},{width:1440,height:900}]){
   await page.setViewportSize(viewport);assert.equal((await page.goto(base+'/learn/'+id+'?academyViewport='+viewport.width,{waitUntil:'domcontentloaded'}))?.status(),200);
   await page.getByRole('heading',{name:t.title,level:1,exact:true}).waitFor();
   await page.getByRole('heading',{name:'Try it yourself — verified lab path',exact:true}).waitFor();
   await page.getByText('npm run lab:persistence-'+id.replaceAll('.','-'),{exact:true}).waitFor();
   assert.equal(await page.locator('meta[name="robots"][content*="noindex"]').count(),1);
   assert.equal(await page.getByRole('region',{name:'Lesson completion'}).count(),0);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.body.scrollWidth<=innerWidth));
  }
  rows.push({id,viewports:3,labCommandVisible:true,publicationApproved:false});
 }
 assert.deepEqual(errors,[]);
 writeFileSync(join(process.env.RUNNER_TEMP,'performance-release-browser-'+mode+'.json'),JSON.stringify({commit:f.commit,projection:f.projection,topics:rows,browser:mode,publicationApproved:false},null,2)+'\n',{flag:'wx'});
}finally{await context?.close();await browser?.close();if(server.listening)await new Promise(resolve=>{server.close(resolve);server.closeAllConnections();});await app?.close();}
}catch(error){console.error('Browser qualification failed:',error);process.exitCode=1;}
