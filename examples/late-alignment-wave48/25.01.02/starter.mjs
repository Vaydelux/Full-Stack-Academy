export const solve=db=>db.prepare('SELECT count(*) n FROM lines').get().n;
