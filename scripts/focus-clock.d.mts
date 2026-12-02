export function remainingSeconds(deadline:number,now:number):number;
export function clockLabel(seconds:number):string;
export const focusStorageKey:string;
export type FocusSnapshot={duration:number;remaining:number;deadline:number|null;finished:boolean};
export function restoreFocus(raw:string|null,now:number):FocusSnapshot;
