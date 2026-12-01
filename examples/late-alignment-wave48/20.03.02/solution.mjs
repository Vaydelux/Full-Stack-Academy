export const solve=(db,oldWriters)=>oldWriters===0&&db.prepare('SELECT count(*) n FROM accounts WHERE display IS NULL').get().n===0;
