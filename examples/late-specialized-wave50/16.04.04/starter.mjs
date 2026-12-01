export async function fail(c,id,max){await c.hincrby('attempts',id,1);await c.rpush('ready',id)}export async function redrive(c,id,approved){await c.rpush('ready',id);return true}
