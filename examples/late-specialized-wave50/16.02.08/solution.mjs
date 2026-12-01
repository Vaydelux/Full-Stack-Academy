export function fill(c,version,value){return c.eval("if redis.call('GET',KEYS[1])==ARGV[1] then redis.call('SET',KEYS[2],ARGV[2]); return 1 end; return 0",2,'revision','cache',String(version),value)}
