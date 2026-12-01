import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
import {DatabaseSync} from 'node:sqlite';
test("25.01.01 Indexed lookup versus monthly aggregation",{timeout:20000},async t=>{
const db=new DatabaseSync(':memory:');try{db.exec("CREATE TABLE orders(id INTEGER PRIMARY KEY,month TEXT,amount INTEGER); INSERT INTO orders VALUES(1,'2026-01',10),(2,'2026-01',20),(3,'2026-02',100); CREATE INDEX orders_month ON orders(month)");assert.deepEqual(solve(db),{lookup:10,monthly:30});const point=db.prepare('EXPLAIN QUERY PLAN SELECT amount FROM orders WHERE id=1').all();const monthly=db.prepare("EXPLAIN QUERY PLAN SELECT sum(amount) FROM orders WHERE month='2026-01'").all();assert.match(point.map(x=>x.detail).join(' '),/INTEGER PRIMARY KEY/);assert.match(monthly.map(x=>x.detail).join(' '),/orders_month/);db.prepare('INSERT INTO orders VALUES(4,?,?)').run('2026-01',5);assert.deepEqual(solve(db),{lookup:10,monthly:35});}finally{db.close();}
});
