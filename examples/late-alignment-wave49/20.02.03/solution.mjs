import {createHash} from 'node:crypto';export const solve=(os,lock,hit)=>({key:os+'-'+createHash('sha256').update(lock).digest('hex'),steps:['npm ci','acceptance']});
