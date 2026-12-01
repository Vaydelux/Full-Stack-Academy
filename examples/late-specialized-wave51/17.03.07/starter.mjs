export async function replay(pending,send){while(pending.length){if(!await send(pending.shift()))return false}return true}
