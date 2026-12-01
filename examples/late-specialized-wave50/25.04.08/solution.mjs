export async function worker(seen,id,size,run){if(size>1000000)return 'rejected';if(seen.has(id))return 'duplicate';try{await run();seen.add(id);return 'done'}catch{return 'failed'}}
