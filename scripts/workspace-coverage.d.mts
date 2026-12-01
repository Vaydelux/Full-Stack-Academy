export type WorkspaceAccess='published'|'reading'|'planned';
export type WorkspaceTopic={id:string;access:WorkspaceAccess};
export function workspaceCoverage(catalog:readonly WorkspaceTopic[],complete:Readonly<Record<string,boolean>>,studyIds:readonly string[]|null):{available:number;guided:number;reading:number;guidedDone:number;readingDone:number;done:number;nextId:string|null};
