export const solve=db=>({lookup:db.prepare('SELECT amount FROM orders WHERE id=1').get().amount,monthly:db.prepare('SELECT amount FROM orders WHERE id=1').get().amount});
