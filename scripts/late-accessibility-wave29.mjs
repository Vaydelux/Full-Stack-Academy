/** New WCAG automated diagnostics, not human accessibility certification. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url)),catalog=JSON.parse(readFileSync(join(root,'data/curriculum.json'),'utf8'));
const [phase,shard,out,...extra]=process.argv.slice(2),bounds={P5:[15,18,119],P6:[19,23,144],P7:[24,27,136]};assert.ok(Object.hasOwn(bounds,phase)&&['0','1','2','3'].includes(shard)&&out&&!extra.length);assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.RUNNER_OS,'Linux');
const [min,max,count]=bounds[phase],all=catalog.lessons.filter(t=>Number(t.id.slice(0,2))>=min&&Number(t.id.slice(0,2))<=max&&t.id!=='15.02.04').sort((a,b)=>a.id.localeCompare(b.id));assert.equal(all.length,count);const topics=all.filter((_,i)=>i%4===Number(shard));
const base=process.env.ACADEMY_BASE_URL;assert.match(base,/^http:\/\/127\.0\.0\.1:\d+$/);const require=createRequire(join(process.env.ACADEMY_BROWSER_ROOT,'package.json')),{chromium}=require('playwright'),axePath=require.resolve('axe-core/axe.min.js'),browser=await chromium.launch({headless:true});
const rows=[];let total=0;let incompleteCount=0;
try{
 const context=await browser.newContext({reducedMotion:'reduce'}),page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const t of topics){
  const checks=[];
  for(const viewport of [{width:1440,height:900},{width:320,height:780}]){
   await page.setViewportSize(viewport);const u=new URL('/learn/'+t.id,base);u.searchParams.set('academyA11y',String(viewport.width));assert.equal((await page.goto(u.href,{waitUntil:'domcontentloaded'}))?.status(),200,t.id);
   await page.getByRole('heading',{name:t.title,level:1,exact:true}).waitFor();const article=page.getByRole('article',{name:'Reading edition article'});await article.waitFor();assert.equal(await page.locator('meta[name="robots"][content*="noindex"]').count(),1);
   const storage=()=>page.evaluate(()=>localStorage.getItem('fullstack-academy-v1')),before=await storage();
   await page.keyboard.press('Tab');const focus=await page.evaluate(()=>{const e=document.activeElement;return {tag:e?.tagName,role:e?.getAttribute('role'),visible:!!e&&e!==document.body&&e.getClientRects().length>0&&getComputedStyle(e).visibility==='visible'};});
   await page.addScriptTag({path:axePath});
   const result=await page.evaluate(async()=>{const r=await window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});const slim=x=>x.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,failureSummary:n.failureSummary??null}))}));return {violations:slim(r.violations),incomplete:slim(r.incomplete),passedRules:r.passes.length};});
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth||document.body.scrollWidth>innerWidth);
   assert.equal(await storage(),before,'Reading diagnostics must not grant progress');assert.equal(await page.getByRole('button',{name:'Mark complete',exact:true}).count(),0);
   checks.push({viewport,focus,overflow,...result});incompleteCount+=result.incomplete.length;total+=result.violations.length+Number(!focus.visible)+Number(overflow);
  }
  rows.push({id:t.id,checks,manualAccessibilityReviewed:false,publicationApproved:false});
 }
 assert.deepEqual(errors,[]);await context.close();
}finally{await browser.close();}
assert.equal(rows.length,topics.length);writeFileSync(out,JSON.stringify({schemaVersion:1,commit:process.env.GITHUB_SHA,phase,shard,topics:rows,viewportChecks:rows.length*2,blockingObservations:total,incompleteRuleObservations:incompleteCount,manualAccessibilityReviewed:false,publicationApproved:false},null,2)+'\n',{flag:'wx'});console.log(JSON.stringify({phase,shard,topics:rows.length,viewportChecks:rows.length*2,blockingObservations:total,incompleteRuleObservations:incompleteCount,manualAccessibilityReviewed:false}));if(total)process.exitCode=1;
