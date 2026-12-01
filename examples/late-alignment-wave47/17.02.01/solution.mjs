export const solve=(db,tenant,user)=>db.prepare('SELECT event,unread FROM notifications WHERE tenant=? AND recipient=? ORDER BY event').all(tenant,user);
