export function solve(db,quantity,barrier=()=>{}){barrier();return db.prepare('UPDATE stock SET qty=qty-? WHERE qty>=?').run(quantity,quantity).changes===1;}
