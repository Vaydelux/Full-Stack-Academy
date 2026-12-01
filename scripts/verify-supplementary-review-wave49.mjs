import assert from 'node:assert/strict';
import {readFileSync,lstatSync} from 'node:fs';
import {topicPlan} from './late-topic-exercises.mjs';
const read=p=>JSON.parse(readFileSync(p));
const c=read('docs/qualification-wave49-review-catalog.json'),a=read('docs/qualification-wave49-artifacts.json');
assert.equal(c.publicationApproved,false);assert.equal(c.creditEnabled,false);assert.equal(c.topics.length,143);assert.equal(new Set(c.topics.map(x=>x.id)).size,143);
const entries=a.runs.flatMap(g=>g.artifacts.filter(x=>/alignment|specialized/.test(x.name)&&/\d{2}\.\d{2}\.\d{2}$/.test(x.name)).map(x=>({...x,run:g.run,commit:g.head})));assert.equal(entries.length,143);
const known=["examples/p6-react-alignment-wave44/manifest.json","examples/late-alignment-wave46/manifest.json","examples/late-alignment-wave47/manifest.json","examples/late-specialized-wave47/manifest.json","examples/late-alignment-wave48/manifest.json","examples/late-alignment-wave48b/manifest.json","examples/late-alignment-wave49/manifest.json","examples/late-specialized-wave49/manifest.json"].flatMap(p=>read(p).topics.map(x=>({...x,dir:x.dir??p.slice(0,-'manifest.json'.length)+x.id})));
for(const row of c.topics){assert.match(row.id,/^\d{2}\.\d{2}\.0[1-8]$/);topicPlan(row.id);const receipt=entries.find(x=>x.name.endsWith('-'+row.id));assert.ok(receipt);assert.equal(row.run,receipt.run);assert.equal(row.commit,receipt.commit);assert.equal(row.artifactId,receipt.id);assert.equal(row.digest,receipt.digest);assert.equal(row.environment,/react-alignment|specialized/.test(receipt.name)?'isolated-hosted':'local-node');const m=known.find(x=>x.id===row.id);if(m){assert.equal(row.dir,m.dir);assert.equal(row.title,m.title);assert.equal(row.scope,m.remaining??m.scope);}else {assert.ok(['15.01.01','19.01.01','24.02.01'].includes(row.id));assert.equal(row.dir,'examples/late-alignment-wave45/'+row.id);}
 for(const name of ['README.md','starter.mjs','solution.mjs','acceptance.test.mjs']){const s=lstatSync(row.dir+'/'+name);assert.ok(s.isFile()&&!s.isSymbolicLink());}
}
console.log(JSON.stringify({topics:c.topics.length,phaseCounts:Object.fromEntries(['P5','P6','P7'].map(p=>[p,c.topics.filter(x=>{const n=Number(x.id.slice(0,2));return p==='P5'?n<=18:p==='P6'?n>=19&&n<=23:n>=24;}).length])),publicationApproved:false,creditEnabled:false}));
