export async function processAsset(c,id,clean){await c.set(id,clean?'ready':'blocked')}
