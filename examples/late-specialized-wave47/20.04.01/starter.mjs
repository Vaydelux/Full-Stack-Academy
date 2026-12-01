import {writeFileSync,chmodSync} from 'node:fs';export const solve=p=>{writeFileSync(p,'synthetic');chmodSync(p,0o644);};
