export async function load(c,ids){for(const id of ids)await c.hincrby('counts','bucket:'+(id%4),1)}
