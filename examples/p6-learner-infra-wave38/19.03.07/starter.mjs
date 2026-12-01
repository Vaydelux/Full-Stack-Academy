import {UnauthorizedException,NotFoundException} from '../nest.mjs';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
export const solve=async(store,actor,id)=>store.find(actor,id);
