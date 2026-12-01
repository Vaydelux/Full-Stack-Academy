export async function change(db,actor,tenant,value){await db.query('UPDATE policies SET value=$1 WHERE tenant=$2',[value,tenant]);return true}
