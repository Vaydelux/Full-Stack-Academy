import {containerPolicy} from '../../p6-quality/labs.mjs';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
export const solve=f=>{const x=f.inspect();return [x.HostConfig.NetworkMode,Object.keys(x.NetworkSettings.Ports??{})];};
