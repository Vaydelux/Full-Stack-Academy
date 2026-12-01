export const solve=(db)=>db.query("SELECT id FROM points WHERE geom && ST_MakeEnvelope(-1,-1,1,1,3857) ORDER BY id");
