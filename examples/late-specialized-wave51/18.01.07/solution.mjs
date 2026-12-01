export async function processAsset(c,id,clean){const previous=await c.get(id);if(previous==='blocked')return;await c.set(id,clean?'ready':'blocked')}
