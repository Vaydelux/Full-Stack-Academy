const status=document.getElementById('status');
async function check(){
 const invoke=window.__TAURI__?.core?.invoke;
 if(!invoke){status.textContent='Bundled local web content';return;}
 try{
  const answer=await invoke('echo_note',{note:{id:'fixture-1',title:'Academy'}});
  if(answer.title!=='Academy'||answer.id!=='fixture-1')throw Error('DTO mismatch');
  let rejected=false;
  try{await invoke('echo_note',{note:{id:'../invalid',title:'bad'}});}catch{rejected=true;}
  if(!rejected)throw Error('Invalid DTO accepted');
  rejected=false;
  try{await invoke('execute_shell',{});}catch{rejected=true;}
  if(!rejected)throw Error('Unregistered command accepted');
  status.textContent='Native bridge checks passed';
  await invoke('complete_smoke');
 }catch{status.textContent='Native bridge checks failed';}
}
document.getElementById('check').addEventListener('click',check);
void check();
