\set ON_ERROR_STOP on
CREATE EXTENSION pg_trgm;
CREATE TABLE docs(id text PRIMARY KEY, tenant text NOT NULL, title text NOT NULL,
  body text NOT NULL, search tsvector GENERATED ALWAYS AS
  (to_tsvector('english',title || ' ' || body)) STORED);
CREATE INDEX docs_search ON docs USING gin(search);
CREATE INDEX docs_trigram ON docs USING gin(title gin_trgm_ops);
INSERT INTO docs(id,tenant,title,body) VALUES
 ('a','alpha','TaskFlow','postgres search index'),('b','beta','TaskFlow secret','postgres search'),
 ('c','alpha','Other','unrelated text');
INSERT INTO docs(id,tenant,title,body)
 SELECT 'f'||i,'alpha','filler '||i,'unrelated content' FROM generate_series(1,5000) i;
ANALYZE docs;
CREATE ROLE academy_search NOLOGIN NOSUPERUSER NOBYPASSRLS;
GRANT SELECT ON docs TO academy_search;
ALTER TABLE docs ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_read ON docs FOR SELECT TO academy_search USING(tenant='alpha');
SET ROLE academy_search;
DO $$
BEGIN
 IF (SELECT array_agg(id ORDER BY id) FROM docs WHERE search @@ plainto_tsquery('english','postgres')) IS DISTINCT FROM ARRAY['a']::text[] THEN RAISE EXCEPTION 'FTS/RLS mismatch'; END IF;
 IF EXISTS(SELECT 1 FROM docs WHERE id='b') THEN RAISE EXCEPTION 'foreign row visible'; END IF;
END $$;
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF) SELECT id FROM docs WHERE search @@ plainto_tsquery('english','postgres');
\echo ACADEMY_SPECIALIZED_PASS 18.03.01
DO $$ BEGIN
 IF (SELECT array_agg(id ORDER BY id) FROM docs WHERE title ILIKE '%TaskFlo%') IS DISTINCT FROM ARRAY['a']::text[] THEN RAISE EXCEPTION 'trigram/RLS mismatch'; END IF;
END $$;
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF) SELECT id FROM docs WHERE title ILIKE '%TaskFlo%';
\echo ACADEMY_SPECIALIZED_PASS 18.03.02
RESET ROLE;
UPDATE docs SET body='newword' WHERE id='a';
SET ROLE academy_search;
DO $$ BEGIN
 IF EXISTS(SELECT 1 FROM docs WHERE search @@ plainto_tsquery('english','postgres')) OR NOT EXISTS(SELECT 1 FROM docs WHERE id='a' AND search @@ plainto_tsquery('english','newword')) THEN RAISE EXCEPTION 'stale update'; END IF;
END $$;
RESET ROLE;
DELETE FROM docs WHERE id='a';
SET ROLE academy_search;
DO $$ BEGIN
 IF EXISTS(SELECT 1 FROM docs WHERE search @@ plainto_tsquery('english','newword')) THEN RAISE EXCEPTION 'stale delete'; END IF;
END $$;
RESET ROLE;
\echo ACADEMY_SPECIALIZED_PASS 18.03.05
