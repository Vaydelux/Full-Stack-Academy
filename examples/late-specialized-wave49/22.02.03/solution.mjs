export const solve=(Pool,url,max)=>new Pool({connectionString:url,max,connectionTimeoutMillis:3000});
