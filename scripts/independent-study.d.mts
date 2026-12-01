export const STUDY_KEY:string;
export function parseStudy(raw:unknown):string[]|null;
export function changeStudy(raw:unknown,id:unknown,studied:unknown):string|null;
export function studySummary<T extends {id:string}>(catalog:readonly T[],ids:readonly string[]|null):{total:number;studied:number;next:T|null};
export function exportStudyBackup(raw:unknown,catalog:readonly {id:string}[]):string|null;
export function mergeStudyBackup(raw:unknown,backup:unknown,catalog:readonly {id:string}[]):string|null;
