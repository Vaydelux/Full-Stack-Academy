export function invoke(policy,repo,actor){return policy(actor)?{status:200,body:repo()}:{status:404}}
