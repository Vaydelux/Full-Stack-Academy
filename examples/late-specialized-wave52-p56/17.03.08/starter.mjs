export function apply(Y,doc,db,actor,op){Y.applyUpdate(doc,op.update);db.prepare('INSERT OR IGNORE INTO ops VALUES(?)').run(op.id);return true}
