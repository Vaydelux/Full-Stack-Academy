export const solve=(Pool,url,max)=>new Pool({connectionString:url,max:8,connectionTimeoutMillis:3000});
