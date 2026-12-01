export const solve=(db,tenant,user)=>db.prepare('SELECT event,unread FROM notifications WHERE tenant=? ORDER BY event').all(tenant);
