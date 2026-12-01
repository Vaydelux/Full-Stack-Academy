/** 25.04.03 Literal subprocess arguments. Disposable synthetic local exercise; partial reference only. */
import assert from 'node:assert/strict';
import {createHmac,timingSafeEqual,randomBytes,createCipheriv} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {validPoint,citedAnswer,entitlement} from '../../p7-platforms/labs.mjs';
import {admin,policy} from '../../p7-runtime/topic-security-fixture.mjs';
export const solve=value=>spawnSync(process.execPath,['-e','process.stdout.write(process.argv.at(-1))','--',value],{shell:false,encoding:'utf8',timeout:5000});
