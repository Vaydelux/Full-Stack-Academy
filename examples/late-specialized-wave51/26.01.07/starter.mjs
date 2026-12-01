export async function audit(db,event){if(event.allowed)await db.query('INSERT INTO audit VALUES($1,$2,$3)',[event.token,event.action,event.allowed])}
