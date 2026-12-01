export async function get(db,actor,id){if(!actor)return {status:401};const row=(await db.query('SELECT * FROM tasks WHERE id=$1',[id])).rows[0];return row?{status:200,body:row}:{status:404}}
