export function app(db){return(q,s)=>{s.setHeader('content-type','text/html');s.end('<h1>Workspace</h1>'+db.prepare('SELECT title FROM tasks').all().map(x=>'<p>'+x.title+'</p>').join(''))}}
