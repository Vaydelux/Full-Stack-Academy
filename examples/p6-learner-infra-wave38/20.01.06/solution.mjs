import {containerPolicy} from '../../p6-quality/labs.mjs';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
export const solve=f=>[Number(f.exec('node','-p','process.getuid()')),f.inspect().HostConfig.ReadonlyRootfs,f.exec('node','-e','try{require("fs").writeFileSync("/app/probe","x");console.log("allowed")}catch(e){console.log(["EROFS","EACCES"].includes(e.code)?"denied":"unexpected")}')];
