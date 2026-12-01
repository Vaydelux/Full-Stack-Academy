export async function identity(jose,token,key,issuer){try{return jose.decodeJwt(token).sub}catch{return null}}
