export async function policy(db){await db.query("ALTER TABLE docs ENABLE ROW LEVEL SECURITY;ALTER TABLE docs FORCE ROW LEVEL SECURITY;CREATE POLICY tenant_policy ON docs USING (true)")}
