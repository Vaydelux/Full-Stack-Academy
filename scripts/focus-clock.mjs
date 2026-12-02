/** Pure time model. Wall-clock deadlines avoid timer drift in background tabs. */
export function remainingSeconds(deadline, now) {
 return Math.max(0, Math.ceil((deadline-now)/1000));
}
export function clockLabel(seconds){
 const safe=Math.max(0,Math.floor(seconds));
 return String(Math.floor(safe/60)).padStart(2,'0')+':'+String(safe%60).padStart(2,'0');
}
