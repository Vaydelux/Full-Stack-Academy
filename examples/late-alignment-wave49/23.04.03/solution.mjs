export const solve=x=>x.transient&&x.idempotent&&x.attempts<3&&x.remaining>=x.delay+x.nextWork;
