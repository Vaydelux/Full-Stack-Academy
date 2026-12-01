export const solve=(actor,docs,output,tool)=>({docs,citations:output.citations,result:tool(output.action)});
