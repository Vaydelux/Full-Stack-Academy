export async function dashboard(db,tenant){return (await db.query('SELECT count(DISTINCT id)::int n,max(received_at)::int latest FROM events WHERE tenant=$1',[tenant])).rows[0]}
