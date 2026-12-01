/** Keep personal study marks distinct from validated guided completion. */
export function workspaceCoverage(catalog,complete,studyIds){
 const studied=new Set(studyIds??[]);
 const guided=catalog.filter(t=>t.access==='published');
 const reading=catalog.filter(t=>t.access==='reading');
 const available=catalog.filter(t=>t.access!=='planned');
 const done=t=>t.access==='published'?complete[t.id]===true:t.access==='reading'&&studied.has(t.id);
 return {available:available.length,guided:guided.length,reading:reading.length,guidedDone:guided.filter(done).length,readingDone:reading.filter(done).length,done:available.filter(done).length,nextId:available.find(t=>!done(t))?.id??null};
}
