export const solve=(ctx,cmd,invoke)=>ctx.origin==='app://localhost'&&cmd==='read'&&ctx.member?invoke(cmd):{status:403};
