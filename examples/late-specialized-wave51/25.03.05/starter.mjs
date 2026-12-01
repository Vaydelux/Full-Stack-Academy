export async function add(db,lon,lat){await db.query('INSERT INTO points VALUES(ST_SetSRID(ST_MakePoint($1,$2),4326))',[lon,lat]);return true}
