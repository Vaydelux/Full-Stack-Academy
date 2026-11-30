import {containerPolicy} from '../../p6-quality/labs.mjs';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
export const solve=f=>({layers:f.image().RootFS.Layers.length,match:f.inspect().Image===f.image().Id});
