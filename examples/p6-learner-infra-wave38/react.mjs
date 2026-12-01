import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {join} from 'node:path';
assert.ok(process.env.ACADEMY_TESTING_ROOT);
const require=createRequire(join(process.env.ACADEMY_TESTING_ROOT,'package.json'));
const {JSDOM}=require('jsdom'),dom=new JSDOM('<!doctype html><html><body></body></html>',{url:'http://localhost'});
globalThis.window=dom.window;globalThis.document=dom.window.document;globalThis.HTMLElement=dom.window.HTMLElement;globalThis.Node=dom.window.Node;globalThis.MutationObserver=dom.window.MutationObserver;globalThis.getComputedStyle=dom.window.getComputedStyle.bind(dom.window);Object.defineProperty(globalThis,'navigator',{configurable:true,value:dom.window.navigator});globalThis.IS_REACT_ACT_ENVIRONMENT=true;
export const React=require('react'),{render,screen,cleanup}=require('@testing-library/react'),userEvent=require('@testing-library/user-event').default;
export function Settings({save}){const [state,setState]=React.useState('idle');const submit=async e=>{e.preventDefault();setState('saving');try{await save();setState('saved');}catch{setState('error');}};return React.createElement('form',{onSubmit:submit,'aria-label':'Settings'},React.createElement('label',{htmlFor:'display-name'},'Display name'),React.createElement('input',{id:'display-name',name:'name',defaultValue:'Synthetic',required:true}),React.createElement('button',{type:'submit',disabled:state==='saving'},'Save'),React.createElement('p',{role:'status'},state==='saving'?'Saving':state==='saved'?'Saved':state==='error'?'Could not save':''));}
