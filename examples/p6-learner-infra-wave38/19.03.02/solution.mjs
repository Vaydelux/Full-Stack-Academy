import {UnauthorizedException,NotFoundException} from '../nest.mjs';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
export const solve=async(store,actor,id)=>{if(!actor)throw new UnauthorizedException();const row=await store.find(actor,id);if(!row)throw new NotFoundException();return {id:row.id,title:row.title};};
