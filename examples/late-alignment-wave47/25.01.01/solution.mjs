export const solve=db=>({lookup:db.prepare('SELECT amount FROM orders WHERE id=1').get().amount,monthly:db.prepare("SELECT sum(amount) n FROM orders WHERE month='2026-01'").get().n});
