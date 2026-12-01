export const solve=db=>db.prepare("SELECT id FROM queue WHERE state='pending' ORDER BY id").all().map(x=>x.id);
