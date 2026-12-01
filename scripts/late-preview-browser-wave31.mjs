/** Exercise actual compiled MDX preview routes with no course credit. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {join} from 'node:path';
const [engine,input,out,...extra]=process.argv.slice(2);assert.ok(['chromium','firefox'].includes(engine)&&input&&out&&!extra.length);assert.equal(process.env.GITHUB_ACTIONS,'true');const manifest=JSON.parse(readFileSync(join(input,'manifest.json'),'utf8'));assert.equal(manifest.commit,process.env.GITHUB_SHA);assert.equal(manifest.publicationApproved,false);assert.equal(manifest.creditEnabled,false);
const base=process.env.ACADEMY_BASE_URL;assert.match(base,/^http:\/\/127\.0\.0\.1:\d+$/);const require=createRequire(join(process.env.ACADEMY_BROWSER_ROOT,'package.json')),playwright=require('playwright'),browser=await playwright[engine].launch({headless:true}),rows=[];
try{const context=await browser.newContext({reducedMotion:'reduce'}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const t of manifest.topics){for(const viewport of [{width:320,height:780},{width:812,height:375},{width:1440,height:900}]){
  await page.setViewportSize(viewport);const url=base+'/qualification-wave31/'+t.id+'?width='+viewport.width;assert.equal((await page.goto(url,{waitUntil:'domcontentloaded'}))?.status(),200,t.id);const article=page.getByRole('article',{name:'Compiled review candidate'});await article.getByRole('heading',{name:t.title,level:1,exact:true}).waitFor();await article.getByRole('heading',{name:'Instructor evidence and remaining work',exact:true}).waitFor();await article.getByRole('heading',{name:'Still unverified',exact:true}).waitFor();
  assert.equal(await page.locator('meta[name="robots"][content*="noindex"]').count(),1);assert.equal(await page.getByRole('region',{name:'Lesson completion'}).count(),0);assert.equal(await page.getByRole('button',{name:'Mark complete',exact:true}).count(),0);assert.equal(await article.locator('script,iframe,form').count(),0);assert.equal(await article.locator('pre').count(),t.preservedCodeBlocks);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.body.scrollWidth<=innerWidth));
 }rows.push({id:t.id,viewports:3,noindex:true,creditControlsAbsent:true,compiledMdxRendered:true,publicationApproved:false});}
 assert.deepEqual(errors,[]);await context.close();
}finally{await browser.close();}
writeFileSync(out,JSON.stringify({commit:process.env.GITHUB_SHA,phase:manifest.phase,engine,topics:rows,viewportChecks:rows.length*3,publicationApproved:false,creditEnabled:false},null,2)+'\n',{flag:'wx'});console.log(JSON.stringify({phase:manifest.phase,engine,topics:rows.length,viewportChecks:rows.length*3,publicationApproved:false}));
