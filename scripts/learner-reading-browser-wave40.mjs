import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {join} from 'node:path';
const [engine,phase,shard,input,out,...extra]=process.argv.slice(2);assert.ok(['chromium','firefox'].includes(engine)&&['P5','P6','P7'].includes(phase)&&['0','1'].includes(shard)&&input&&out&&!extra.length);
const m=JSON.parse(readFileSync(input));assert.equal(m.sourceCommit,process.env.GITHUB_SHA);assert.equal(m.creditEnabled,false);const all=m.topics.filter(t=>{const n=Number(t.id.slice(0,2));return phase==='P5'?n<=18:phase==='P6'?n>=19&&n<=23:n>=24;});assert.equal(all.length,{P5:119,P6:144,P7:136}[phase]);const ids=all.filter((_,i)=>i%2===Number(shard));
const require=createRequire(join(process.env.ACADEMY_BROWSER_ROOT,'package.json')),browser=await require('playwright')[engine].launch({headless:true}),base=process.env.ACADEMY_BASE_URL;assert.match(base,/^http:\/\/127\.0\.0\.1:\d+$/);const rows=[];
try{const context=await browser.newContext({reducedMotion:'reduce'}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const storage=()=>page.evaluate(()=>localStorage.getItem('fullstack-academy-v1'));
 for(const t of ids){for(const width of [320,812,1440]){console.log(JSON.stringify({topic:t.id,width,engine,phase,shard}));await page.setViewportSize({width,height:900});assert.equal((await page.goto(base+'/learn/'+t.id+'?learnerCheck='+width,{waitUntil:'domcontentloaded'}))?.status(),200,t.id);const before=await storage();
  const panel=page.getByRole('region',{name:'Independent practice'}),written=panel.getByRole('region',{name:'Written practice'});await written.waitFor();await page.waitForFunction(()=>document.querySelector('[aria-label="Written practice"]')?.getAttribute('aria-busy')==='false');assert.equal(await written.locator('textarea').count(),t.questions.length);
  const review=written.getByRole('button',{name:'Review my responses'});assert.equal(await review.isDisabled(),true);
  for(let i=0;i<t.questions.length;i++){const input=written.locator('textarea').nth(i),value='Synthetic response '+i;assert.equal(await input.isEnabled(),true);await input.fill(value);assert.equal(await input.inputValue(),value);}await page.waitForFunction(()=>{const region=document.querySelector('[aria-label="Written practice"]');return [...(region?.querySelectorAll('button')??[])].some(b=>b.textContent==='Review my responses'&&!b.disabled);});
  await review.click();await written.getByRole('status').getByText('Independent review remains pending. No grade or completion credit has been recorded.').waitFor();
  await written.getByRole('button',{name:'Clear responses'}).click();assert.equal(await review.isDisabled(),true);assert.equal(await written.locator('textarea').first().inputValue(),'');
  await panel.getByText('Repository command and evidence checklist',{exact:true}).click();assert.ok((await panel.innerText()).includes(t.learnerCommand));assert.ok((await panel.innerText()).includes(t.starter));assert.equal(await page.locator('meta[name="robots"][content*="noindex"]').count(),1);assert.equal(await page.getByRole('button',{name:'Mark complete',exact:true}).count(),0);assert.equal(await storage(),before);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 }rows.push({id:t.id,viewports:3,learnerCommandVerified:true,originalQuestions:t.questions.length,manualReviewInteraction:true,creditEnabled:false,publicationApproved:false});}
 assert.deepEqual(errors,[]);await context.close();
}finally{await browser.close();}
writeFileSync(out,JSON.stringify({commit:process.env.GITHUB_SHA,phase,engine,shard:Number(shard),baseline:m.baseline,topics:rows,viewportChecks:rows.length*3,publicationApproved:false,creditEnabled:false},null,2)+'\n',{flag:'wx'});console.log(JSON.stringify({phase,engine,shard:Number(shard),topics:rows.length,viewportChecks:rows.length*3,publicationApproved:false}));
