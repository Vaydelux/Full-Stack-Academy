export async function replay(pending,send){while(pending.length){if(!await send(pending[0]))return false;pending.shift()}return true}
