export async function dispatch(db,send){for(const row of db.prepare("SELECT id FROM outbox WHERE sent=0").all()){if(await send(row.id))db.prepare('UPDATE outbox SET sent=1 WHERE id=?').run(row.id)}}
