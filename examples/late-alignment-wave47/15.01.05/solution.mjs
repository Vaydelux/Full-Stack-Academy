export const solve=(actor,project)=>Boolean(actor&&(project.owner===actor||project.policy==='public'||project.policy==='invited'&&project.invited?.includes(actor)));
