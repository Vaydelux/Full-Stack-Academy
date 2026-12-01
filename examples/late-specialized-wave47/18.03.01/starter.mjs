export const solve=(db,tenant,term)=>db.query("SELECT id FROM docs WHERE vector @@ plainto_tsquery('english',$1) ORDER BY id",[term]);
