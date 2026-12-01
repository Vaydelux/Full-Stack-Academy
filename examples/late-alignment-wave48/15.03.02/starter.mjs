export const solve=(req,write)=>{if(!req.auth)return 401;write();return 200;};
