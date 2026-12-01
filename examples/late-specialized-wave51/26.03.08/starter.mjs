export async function candidates(db,now){return (await db.query('SELECT id FROM records WHERE expires<$1 ORDER BY id',[now])).rows.map(x=>x.id)}
