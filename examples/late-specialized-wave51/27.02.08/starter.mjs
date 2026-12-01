export async function read(db,actor){return {status:200,body:(await db.query('SELECT * FROM tasks')).rows}}
