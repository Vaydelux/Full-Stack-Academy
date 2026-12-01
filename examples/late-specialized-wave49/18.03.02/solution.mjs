export const solve=(db,tenant,q)=>db.query('SELECT id,similarity(name,$2) score FROM docs WHERE tenant=$1 AND similarity(name,$2)>0.2 ORDER BY score DESC,id',[tenant,q]);
