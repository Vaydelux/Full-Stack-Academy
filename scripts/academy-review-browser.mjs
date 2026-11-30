/** Real local browser review for all mapped persistence lessons or late reading topics. */
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {readingPractice} from './reading-practice.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),require=createRequire(import.meta.url);
const mode=process.argv[2];assert.ok(['persistence','P5','P6','P7','reading-persistence-chromium','reading-persistence-firefox'].includes(mode));assert.equal(process.env.GITHUB_ACTIONS,'true');
const review=mode==='persistence',readingPersistence=mode.startsWith('reading-persistence-');
const catalog=JSON.parse(readFileSync(join(root,'data/curriculum.json'),'utf8'));
const head=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
const fixture=review?JSON.parse(readFileSync(join(process.env.RUNNER_TEMP,'persistence-fixture.json'),'utf8')):null;
if(review){assert.equal(process.env.ACADEMY_PERSISTENCE_REVIEW,'YES');assert.equal(fixture.commit,head);assert.equal(fixture.reviewOnly,true);}
const range=mode==='P5'?[15,18]:mode==='P6'?[19,23]:[24,27];
const topics=catalog.lessons.filter(t=>review?fixture.topics.includes(t.id):readingPersistence?/^12\.0[45]\.|^(13|14)\./.test(t.id):Number(t.trackId)>=range[0]&&Number(t.trackId)<=range[1]&&t.id!=='15.02.04');
assert.equal(topics.length,{persistence:80,P5:119,P6:144,P7:136,'reading-persistence-chromium':80,'reading-persistence-firefox':80}[mode]);
const server=createServer();let app,browser,context;
process.env.NODE_ENV='production';process.env.NEXT_TELEMETRY_DISABLED='1';
const {chromium,firefox}=createRequire(join(process.env.ACADEMY_BROWSER_ROOT,'package.json'))('playwright');
const results=[];
try{
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
 const port=server.address().port,base='http://127.0.0.1:'+port;
 app=require('next')({dev:false,dir:root,hostname:'127.0.0.1',port});await app.prepare();server.on('request',app.getRequestHandler());
 browser=await (mode.endsWith('-firefox')?firefox:chromium).launch({headless:true});context=await browser.newContext({reducedMotion:'reduce'});
 const page=await context.newPage();page.setDefaultTimeout(15000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const seen=new Set();
 for(const topic of topics){
  const first=!seen.has(topic.moduleId);seen.add(topic.moduleId);
  const sizes=review||readingPersistence||first?[{width:320,height:780},{width:812,height:375},{width:1440,height:900}]:[{width:1440,height:900}];
  for(const viewport of sizes){
   await page.setViewportSize(viewport);
   assert.equal((await page.goto(base+'/learn/'+topic.id,{waitUntil:'domcontentloaded',timeout:30000}))?.status(),200,topic.id);
   await page.getByRole('heading',{level:1,name:topic.title,exact:true}).waitFor();
   const article=page.getByRole('article',{name:review?'Guided lesson':'Reading edition article'});await article.waitFor();
   assert.equal(await page.locator('meta[name="robots"][content*="noindex"]').count(),1,'Noindex missing: '+topic.id);
   assert.equal(await page.getByRole('button',{name:'Mark complete',exact:true}).count(),0,'Review credit leak: '+topic.id);
   assert.equal(await page.getByRole('region',{name:'Lesson completion'}).count(),0);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.body.scrollWidth<=innerWidth),'Horizontal overflow '+topic.id+' '+viewport.width);
   if(review){await article.getByText(/NOT PUBLISHED/).first().waitFor();}
   else{
    const practice=page.getByRole('region',{name:'Independent practice'});
    await practice.waitFor();
    await practice.getByText('Independent practice · Not certified',{exact:true}).waitFor();
    if((first||readingPersistence)&&viewport.width===320){
     const summary=practice.getByText('Repository command and evidence checklist',{exact:true});
     await summary.focus();await summary.press('Enter');
     if(readingPersistence){
      const expected=readingPractice(topic.id,topic.trackId==='12'?'postgresql':'p4');
      assert.ok(expected);await practice.getByText(expected.command,{exact:true}).waitFor();
      const learner=practice.getByRole('heading',{name:'Test your edited exercise locally',exact:true});
      assert.equal(await learner.count(),expected.learnerCommand?1:0);
      if(expected.learnerCommand)await practice.getByText(expected.learnerCommand,{exact:true}).waitFor();
      assert.equal(await page.getByRole('region',{name:'Lesson completion'}).count(),0);
     }
     assert.ok((await practice.locator('pre code').first().innerText()).length>10);
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Expanded practice overflow '+topic.id);
    }
    const outline=article.getByRole('navigation',{name:'Reading section outline',includeHidden:true});
    const targets=await outline.locator('a').evaluateAll(links=>links.map(l=>l.getAttribute('href')));
    assert.ok(targets.length&&new Set(targets).size===targets.length,'Invalid outline '+topic.id);
    for(const target of targets)assert.ok(await page.evaluate(id=>!!document.getElementById(id.slice(1)),target),'Missing anchor '+topic.id);
   }
  }
  if(review){
   const quiz=page.getByRole('region',{name:'Practice knowledge check'});await quiz.waitFor();
   const text=readFileSync(join(root,'src/content/lessons',topic.id+'.mdx'),'utf8'),answer=Number(text.match(/correctIndex=\{([0-3])\}/)?.[1]);
   assert.ok(Number.isInteger(answer));const before=await page.evaluate(()=>localStorage.getItem('fullstack-academy-v1'));
   await quiz.getByRole('radio').nth(answer).check();await quiz.getByRole('button',{name:'Check answer'}).click();
   await quiz.getByText('Correct — you identified the concept.',{exact:true}).waitFor();
   assert.equal(await page.evaluate(()=>localStorage.getItem('fullstack-academy-v1')),before,'Draft quiz persisted progress '+topic.id);
  }
  results.push({id:topic.id,viewports:sizes.length,reviewOnly:true,publicationApproved:false});console.log(mode+' '+topic.id+' passed');
 }
 assert.deepEqual(errors,[],'Browser page errors');
 writeFileSync(join(process.env.RUNNER_TEMP,'academy-review-'+mode+'.json'),JSON.stringify({commit:head,mode,topics:results,sourceProjection:fixture?.sourceProjection??null,viewportChecks:results.reduce((n,t)=>n+t.viewports,0),humanReview:false,labQualified:false,publicationApproved:false},null,2)+'\n',{flag:'wx'});
}finally{
 await context?.close();await browser?.close();
 if(server.listening)await new Promise(resolve=>{server.close(resolve);server.closeAllConnections();});
 await app?.close();
}
