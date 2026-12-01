export async function report(db){return [(await db.query('SELECT count(*)::int n FROM events')).rows[0].n]}
