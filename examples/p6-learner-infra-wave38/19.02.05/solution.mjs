import {Settings} from '../react.mjs';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
export const solve=(R,save)=>R.createElement('form',{onSubmit:e=>{e.preventDefault();save();}},R.createElement('label',{htmlFor:'name'},'Name'),R.createElement('input',{id:'name',required:true}),R.createElement('button',{type:'submit'},'Save'));
