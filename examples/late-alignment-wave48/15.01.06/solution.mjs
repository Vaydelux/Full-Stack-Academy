export const solve=env=>{if(!env.DB_PASSWORD)throw Error('server configuration unavailable');return {public:{API_ORIGIN:env.API_ORIGIN},server:{DB_PASSWORD:env.DB_PASSWORD}};};
