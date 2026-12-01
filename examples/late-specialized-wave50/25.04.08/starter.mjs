export async function worker(seen,id,size,run){try{await run();return 'done'}catch{return 'failed'}}
