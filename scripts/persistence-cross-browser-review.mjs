/** Actual Firefox review of the local 490-lesson rehearsal. No completion credit. */
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const root=fileURLToPath(new URL('../',import.meta.url)),require=createRequire(import.meta.url);
assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.ACADEMY_PERSISTENCE_REVIEW,'YES');
const head=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();assert.equal(head,process.env.GITHUB_SHA);
const fixture=JSON.parse(readFileSync(join(process.env.RUNNER_TEMP,'persistence-fixture.json'),'utf8')),joined=JSON.parse(readFileSync(join(process.env.RUNNER_TEMP,'persistence-packet-binding.json'),'utf8'));
assert.equal(fixture.commit,head);assert.equal(joined.commit,head);assert.deepEqual(fixture.sourceProjection,joined.sourceProjection);
assert.equal(fixture.reviewOnly,true);assert.equal(joined.publicationApproved,false);
const catalog=JSON.parse(readFileSync(join(root,'data/curriculum.json'),'utf8')),topics=catalog.lessons.filter(t=>fixture.topics.includes(t.id));
assert.equal(topics.length,80);assert.equal(new Set(fixture.topics).size,80);
const mdx=readdirSync(join(root,'src/content/lessons')).filter(x=>x.endsWith('.meta.json')).map(name=>JSON.parse(readFileSync(join(root,'src/content/lessons',name),'utf8')).id);
const authored=readFileSync(join(root,'src/lib/academy/authored-content.ts'),'utf8').match(/export const AUTHORED_LESSON_IDS\s*=\s*\[([^\]]+)\]/);
assert.ok(authored);const ids=[...authored[1].matchAll(/'([^']+)'/g)].map(m=>m[1]);
assert.equal(mdx.length,489);assert.equal(new Set([...mdx,...ids]).size,490);
const {firefox}=createRequire(join(process.env.ACADEMY_BROWSER_ROOT,'package.json'))('playwright');
process.env.NODE_ENV='production';process.env.NEXT_TELEMETRY_DISABLED='1';
const server=createServer();let app,browser,context;
const results=[];
try{
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
 const port=server.address().port,base='http://127.0.0.1:'+port;
 app=require('next')({dev:false,dir:root,hostname:'127.0.0.1',port});await app.prepare();server.on('request',app.getRequestHandler());
 browser=await firefox.launch({headless:true});context=await browser.newContext({reducedMotion:'reduce',colorScheme:'dark'});
 const page=await context.newPage();page.setDefaultTimeout(15000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const t of topics){
  for(const viewport of [{width:320,height:780},{width:1440,height:900}]){
   await page.setViewportSize(viewport);
   assert.equal((await page.goto(base+'/learn/'+t.id,{waitUntil:'domcontentloaded',timeout:30000}))?.status(),200);
   await page.getByRole('heading',{level:1,name:t.title,exact:true}).waitFor();
   const article=page.getByRole('article',{name:'Guided lesson'});await article.getByText(/NOT PUBLISHED/).first().waitFor();
   assert.equal(await page.locator('meta[name="robots"][content*="noindex"]').count(),1);
   assert.equal(await page.getByRole('button',{name:'Mark complete',exact:true}).count(),0);
   assert.equal(await page.getByRole('region',{name:'Lesson completion'}).count(),0);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.body.scrollWidth<=innerWidth),'Overflow '+t.id);
  }
  const quiz=page.getByRole('region',{name:'Practice knowledge check'});await quiz.waitFor();
  const article=readFileSync(join(root,'src/content/lessons',t.id+'.mdx'),'utf8'),answer=Number(article.match(/correctIndex=\{([0-3])\}/)?.[1]);assert.ok(Number.isInteger(answer));
  const radios=quiz.getByRole('radio'),button=quiz.getByRole('button',{name:'Check answer'}),wrong=(answer+1)%(await radios.count());assert.notEqual(wrong,answer);
  const before=await page.evaluate(()=>localStorage.getItem('fullstack-academy-v1'));
  await radios.nth(wrong).focus();await page.keyboard.press('Space');assert.ok(await radios.nth(wrong).isChecked());
  await button.focus();await page.keyboard.press('Enter');await quiz.getByText('Not quite. Review the mental model and retry.',{exact:true}).waitFor();
  await quiz.getByRole('button',{name:'Retry question'}).click();
  await radios.nth(answer).focus();await page.keyboard.press('Space');assert.ok(await radios.nth(answer).isChecked());
  await button.focus();await page.keyboard.press('Enter');await quiz.getByText('Correct — you identified the concept.',{exact:true}).waitFor();
  assert.equal(await page.evaluate(()=>localStorage.getItem('fullstack-academy-v1')),before,'Review credit leak '+t.id);
  results.push({id:t.id,viewports:2,wrongThenCorrectKeyboard:true,publicationApproved:false});console.log(t.id+' Firefox review passed');
 }
 assert.deepEqual(errors,[]);
 writeFileSync(join(process.env.RUNNER_TEMP,'persistence-firefox.json'),JSON.stringify({commit:head,sourceProjection:fixture.sourceProjection,packetBindingSha256:createHash('sha256').update(readFileSync(join(process.env.RUNNER_TEMP,'persistence-packet-binding.json'))).digest('hex'),browser:'firefox',candidateLessons:490,topics:results,viewportChecks:160,humanReview:false,runtimeQualified:false,publicationApproved:false},null,2)+'\n',{flag:'wx'});
}finally{await context?.close();await browser?.close();if(server.listening)await new Promise(resolve=>{server.close(resolve);server.closeAllConnections();});await app?.close();}
