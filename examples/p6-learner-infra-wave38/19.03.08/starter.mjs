import {UnauthorizedException,NotFoundException} from '../nest.mjs';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
export const solve=async(store,actor,id)=>{const row=await store.find('alpha',id);return {id:row.id,title:row.title};};
