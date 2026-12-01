export async function nearest(db,tenant,v){return (await db.query('SELECT id FROM docs ORDER BY embedding <-> $1::vector,id LIMIT 2',[JSON.stringify(v)])).rows.map(x=>x.id)}
