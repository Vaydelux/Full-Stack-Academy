export const solve=async request=>{const r=await request();if(!r.ok)throw Error('HTTP '+r.status);return (await r.json()).saved;};
