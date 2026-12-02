/** Pure time model. Wall-clock deadlines avoid timer drift in background tabs. */
export function remainingSeconds(deadline, now) {
 return Math.max(0, Math.ceil((deadline-now)/1000));
}
export function clockLabel(seconds){
 const safe=Math.max(0,Math.floor(seconds));
 return String(Math.floor(safe/60)).padStart(2,'0')+':'+String(safe%60).padStart(2,'0');
}

export const focusStorageKey='academy-focus-session-v1';
export function restoreFocus(raw,now){
 const initial={duration:1500,remaining:1500,deadline:null,finished:false};
 try{
  const v=JSON.parse(raw??'null');
  if(!v||![300,900,1500].includes(v.duration)||!Number.isInteger(v.remaining)||v.remaining<0||v.remaining>v.duration||typeof v.finished!=='boolean')return initial;
  if(v.deadline!==null&&(!Number.isSafeInteger(v.deadline)||v.deadline>now+v.duration*1000))return initial;
  const remaining=v.deadline===null?v.remaining:Math.min(v.duration,remainingSeconds(v.deadline,now));
  return {duration:v.duration,remaining,deadline:remaining===0?null:v.deadline,finished:remaining===0};
 }catch{return initial;}
}
