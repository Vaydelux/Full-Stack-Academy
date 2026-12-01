import {writeFileSync,chmodSync} from 'node:fs';export const solve=p=>{writeFileSync(p,'synthetic',{mode:0o600});chmodSync(p,0o400);};
