export async function report(db){return (await db.query('SELECT tableoid::regclass::text partition,count(*)::int n FROM events GROUP BY tableoid ORDER BY n DESC')).rows.map(x=>x.n)}
