export const solve=(db,tenant,term)=>db.query("SELECT id FROM docs WHERE tenant=$1 AND vector @@ plainto_tsquery('english',$2) ORDER BY id",[tenant,term]);
