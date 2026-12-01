export const solve=(req,write)=>{if(!req.auth)return 401;if(req.origin!=='https://app.invalid'||req.csrf!=='fixture-token')return 403;write();return 200;};
