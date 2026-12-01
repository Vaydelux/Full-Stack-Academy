import assert from 'node:assert/strict';
import {posix} from 'node:path';

// Bounded lexical discovery of literal relative static ESM imports/re-exports.
// Dynamic paths, runtime file reads, subprocesses and external packages are not inferred.
export function staticLocalImports(source){
 const pattern=/(?:\bfrom\s+|(?:^|\n)\s*import\s*)['"](\.\.?\/[^'"\r\n]+)['"]/g;
 return [...new Set([...source.matchAll(pattern)].map(match=>match[1]))].sort();
}

export function collectStaticDependencies(entry,explicit,read){
 const seen=new Set([entry]),pending=[entry],result=[];
 function add(path){
  assert.ok(typeof path==='string'&&path===posix.normalize(path)&&!posix.isAbsolute(path)&&!path.startsWith('../')&&path!=='..'&&!path.includes('\\'),'Unsafe local dependency: '+path);
  if(seen.has(path))return;
  seen.add(path);pending.push(path);result.push(path);
 }
 for(const path of explicit)add(path);
 while(pending.length){
  const path=pending.pop();
  const bytes=read(path);
  if(!/\.(?:mjs|cjs|js|ts|tsx|jsx)$/.test(path))continue;
  for(const specifier of staticLocalImports(bytes.toString('utf8'))){
   const target=posix.normalize(posix.join(posix.dirname(path),specifier));
   add(target);
  }
 }
 return result.sort();
}
