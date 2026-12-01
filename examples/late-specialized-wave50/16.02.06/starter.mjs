export async function admit(c,client,window,limit){const n=await c.incr('limit:'+client+':'+window+':'+c.options.connectionName);return n<=limit}
