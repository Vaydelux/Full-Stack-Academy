export async function locate(db,tenant){return (await db.query('SELECT id FROM points WHERE tenant=$1 AND ST_Covers(ST_MakeEnvelope(0,0,10,10,4326),geom) ORDER BY id',[tenant])).rows.map(x=>x.id)}
