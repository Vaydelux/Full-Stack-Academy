export interface ReadingPractice {scope:string;starter?:string;command:string;runCommand?:string;learnerCommand?:string;learnerNote?:string;note:string}
export function readingPractice(id:string,group:string):ReadingPractice|null;
