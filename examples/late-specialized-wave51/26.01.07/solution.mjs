export async function audit(db,event){await db.query('INSERT INTO audit VALUES($1,$2,$3)',[event.actor,event.action,event.allowed])}
