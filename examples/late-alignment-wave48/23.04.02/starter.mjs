export const solve=async (discover,send)=>send((await discover())[0].url);
