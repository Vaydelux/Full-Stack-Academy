import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {verify80} from './persistence-80-candidate.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),f=verify80(root),mode=process.argv[2];
assert.ok(['chromium','firefox'].includes(mode));
const require=createRequire(import.meta.url),{chromium,firefox}=createRequire(join(process.env.ACADEMY_BROWSER_ROOT,'package.json'))('playwright');
const catalog=JSON.parse(readFileSync(join(root,'data/curriculum.json'),'utf8'));
process.env.NODE_ENV='production';process.env.NEXT_TELEMETRY_DISABLED='1';
const server=createServer();let app,browser,context;const rows=[];
try{try{
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
 const port=server.address().port,base='http://127.0.0.1:'+port;
 app=require('next')({dev:false,dir:root,hostname:'127.0.0.1',port});await app.prepare();server.on('request',app.getRequestHandler());
 browser=await (mode==='chromium'?chromium:firefox).launch();context=await browser.newContext({reducedMotion:'reduce'});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const id of f.topics){
  const topic=catalog.lessons.find(t=>t.id===id);
  for(const viewport of [{width:320,height:780},{width:812,height:375},{width:1440,height:900}]){
   await page.setViewportSize(viewport);assert.equal((await page.goto(base+'/learn/'+id+'?academyViewport='+viewport.width,{waitUntil:'domcontentloaded'}))?.status(),200);
   await page.getByRole('heading',{level:1,name:topic.title,exact:true}).waitFor();
   await page.getByRole('heading',{name:'Candidate lab — instructor acceptance',exact:true}).waitFor();
   await page.getByText('npm run lab:persistence-'+id.replaceAll('.','-'),{exact:true}).waitFor();
   assert.equal(await page.locator('meta[name="robots"][content*="noindex"]').count(),1);
   assert.equal(await page.getByRole('region',{name:'Lesson completion'}).count(),0);
   assert.equal(await page.getByRole('button',{name:'Mark complete',exact:true}).count(),0);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.body.scrollWidth<=innerWidth));
  }
  const quiz=page.getByRole('region',{name:'Practice knowledge check'});await quiz.waitFor();
  const body=readFileSync(join(root,'src/content/lessons',id+'.mdx'),'utf8'),answer=Number(body.match(/correctIndex=\{([0-3])\}/)?.[1]);assert.ok(Number.isInteger(answer));
  const before=await page.evaluate(()=>localStorage.getItem('fullstack-academy-v1'));
  await quiz.getByRole('radio').nth(answer).check();await quiz.getByRole('button',{name:'Check answer'}).click();
  await quiz.getByText('Correct — you identified the concept.',{exact:true}).waitFor();
  assert.equal(await page.evaluate(()=>localStorage.getItem('fullstack-academy-v1')),before);
  rows.push({id,viewports:3,quizIsolated:true,publicationApproved:false});
 }
 assert.deepEqual(errors,[]);verify80(root);
 writeFileSync(join(process.env.RUNNER_TEMP,'candidate80-browser.json'),JSON.stringify({commit:f.head,browser:mode,projection:f.projection,topics:rows,reviewOnly:true,publicationApproved:false},null,2)+'\n',{flag:'wx'});
}finally{await context?.close();await browser?.close();if(server.listening)await new Promise(resolve=>{server.close(resolve);server.closeAllConnections();});await app?.close();}
}catch(error){console.error('Browser qualification failed:',error);process.exitCode=1;}
