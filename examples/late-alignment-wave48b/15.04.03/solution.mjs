import {verify} from 'node:crypto';export const solve=(keys,active,packet)=>active.includes(packet.kid)&&Object.hasOwn(keys,packet.kid)&&verify(null,packet.data,keys[packet.kid],packet.signature);
