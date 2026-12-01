export const solve=db=>db.prepare('SELECT count(DISTINCT order_id) n FROM lines').get().n;
