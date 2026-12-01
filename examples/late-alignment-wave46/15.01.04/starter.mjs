export const solve=(db,actor,input)=>{db.prepare('UPDATE profiles SET name=?,locale=?,role=COALESCE(?,role) WHERE actor=?').run(input.name,input.locale,input.role??null,actor);};
