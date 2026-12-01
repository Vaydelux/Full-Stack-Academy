export const solve=(db)=>db.query("SELECT id FROM points WHERE ST_DWithin(geom,ST_SetSRID(ST_MakePoint(0,0),3857),1) ORDER BY id");
