export async function fan(db,tenant,event){return db.query('INSERT INTO deliveries SELECT tenant,id,$2 FROM audience WHERE tenant=$1 ORDER BY id LIMIT 1 ON CONFLICT DO NOTHING',[tenant,event])}
