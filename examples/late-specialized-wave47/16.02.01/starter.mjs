export const solve=make=>({async read(){const c=make();try{await c.connect();return await c.client('ID');}finally{c.disconnect();}},async reconnect(){},close(){}});
