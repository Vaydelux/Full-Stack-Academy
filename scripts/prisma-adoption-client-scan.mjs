import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
const [canary,...extra]=process.argv.slice(2);assert.match(canary,/^academy_nonsecret_[a-f0-9]{48}$/);assert.equal(extra.length,0);
let count=0;function scan(dir){for(const e of readdirSync(dir,{withFileTypes:true})){const p=join(dir,e.name);assert.ok(!e.isSymbolicLink());if(e.isDirectory())scan(p);else if(e.isFile()){assert.ok(!readFileSync(p).includes(canary),'Synthetic credential found in client asset '+p);count++;}}}
scan('.next/static');assert.ok(count>0);console.log(JSON.stringify({clientAssets:count,syntheticCredentialAbsent:true}));
