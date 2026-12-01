export async function read(db,actor){const row=(await db.query('SELECT * FROM tasks')).rows[0];return {status:200,body:row}}
