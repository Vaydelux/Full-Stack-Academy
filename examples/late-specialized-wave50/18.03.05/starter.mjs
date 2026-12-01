export function sync(db,id,rev,deleted){return db.query('INSERT INTO docs VALUES($1,$2,$3) ON CONFLICT(id) DO UPDATE SET rev=excluded.rev,deleted=excluded.deleted',[id,rev,deleted])}
