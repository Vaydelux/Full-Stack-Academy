export interface ReadingPractice {scope:string;command:string;runCommand?:string;note:string}
export function readingPractice(id:string,group:string):ReadingPractice|null;
