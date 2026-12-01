export function query(){return "SELECT tenant,sum(units) FROM values('tenant String, units UInt32', ('a',2),('a',3),('b',7)) GROUP BY tenant ORDER BY tenant FORMAT TSV"}
