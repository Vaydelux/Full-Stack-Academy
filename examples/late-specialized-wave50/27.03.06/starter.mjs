export async function search(db,tenant,q,limit){return (await db.query("SELECT id FROM docs WHERE to_tsvector('simple',body) @@ plainto_tsquery('simple',$1) ORDER BY id",[q])).rows.map(x=>x.id)}
