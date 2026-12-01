export async function locate(db,tenant){return (await db.query('SELECT id FROM points WHERE ST_Contains(ST_MakeEnvelope(0,0,10,10,4326),geom) ORDER BY id')).rows.map(x=>x.id)}
