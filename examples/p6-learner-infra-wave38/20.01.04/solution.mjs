import {containerPolicy} from '../../p6-quality/labs.mjs';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
export const solve=f=>{f.run('run','--rm','--network','none','-v',f.volume+':/data',f.base,'node','-e','require("fs").writeFileSync("/data/probe","synthetic")');return f.run('run','--rm','--network','none','-v',f.volume+':/data:ro',f.base,'node','-p','require("fs").readFileSync("/data/probe","utf8")');};
