export function stream(res,release,authorized){return release.then(()=>res.end('<html><body><h1>Workspace</h1><p>Details</p></body></html>'))}
