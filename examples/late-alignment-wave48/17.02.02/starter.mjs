export const solve=(db,user,id)=>db.prepare('UPDATE notices SET unread=0').run();
