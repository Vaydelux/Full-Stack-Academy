import {verify} from 'node:crypto';export const solve=(key,p,now,read)=>verify(null,p.bytes,key,p.signature)?read():null;
