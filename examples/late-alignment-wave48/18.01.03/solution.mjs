import {verifyUploadToken} from '../../p5-integrations/labs.mjs';export const solve=(secret,token,claims)=>{try{verifyUploadToken(secret,token,claims);return true;}catch{return false;}};
