import test from 'node:test';
import assert from 'node:assert/strict';
import {verifyNativeMarkers} from '../scripts/native-runtime-receipt.mjs';
const markers=ids=>ids.map(id=>'ACADEMY_NATIVE_PASS '+id).join('\n');
test('native evidence cannot omit or duplicate scope markers',()=>{
 const ids=['24.01.01','24.01.02','24.01.08'];
 assert.deepEqual(verifyNativeMarkers('android',markers(ids)),ids);
 for(const list of [ids.slice(1),[...ids,ids[0]],[...ids].reverse()])assert.throws(()=>verifyNativeMarkers('android',markers(list)));
 assert.throws(()=>verifyNativeMarkers('ios',markers(ids)));
 assert.throws(()=>verifyNativeMarkers('unknown',markers(ids)));
});
