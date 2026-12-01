import {verify} from 'node:crypto';export const solve=(keys,active,packet)=>verify(null,packet.data,keys[packet.kid],packet.signature);
