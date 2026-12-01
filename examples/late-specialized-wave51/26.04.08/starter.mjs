export async function action(db,actor,id){const x=await db.query("UPDATE tasks SET state='closed' WHERE id=$1",[id]);return x.rowCount===1}
