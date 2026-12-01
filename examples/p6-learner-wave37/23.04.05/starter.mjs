/** 23.04.05 Scoped partition routing — intentionally incomplete. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {writeFileSync,chmodSync} from 'node:fs';
import {latencyReport,matrixGate,topologyPolicy} from '../../p6-quality/labs.mjs';
import {capacity,dependencyCycle} from '../../p6-operations/labs.mjs';
import {retry} from '../../p6-runtime/resilience.mjs';
export const solve=(db,shard,id)=>db.prepare('SELECT id FROM shard0 WHERE id=? UNION ALL SELECT id FROM shard1 WHERE id=?').get(id,id)?.id??null;
