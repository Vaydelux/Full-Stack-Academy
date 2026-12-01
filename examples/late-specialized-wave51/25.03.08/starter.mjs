export async function search(db,tenant,limit){return (await db.query('SELECT id FROM points ORDER BY id')).rows.map(x=>x.id)}
