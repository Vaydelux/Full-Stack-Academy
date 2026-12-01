export async function page(db,tenant,revision,cursor){return (await db.query('SELECT id FROM docs WHERE tenant=$1 AND id>$2 ORDER BY id LIMIT 2',[tenant,cursor?.id??0])).rows.map(x=>x.id)}
