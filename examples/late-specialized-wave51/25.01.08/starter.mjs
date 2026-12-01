export async function dashboard(db,tenant){return (await db.query('SELECT count(*)::int n,max(received_at)::int latest FROM events')).rows[0]}
