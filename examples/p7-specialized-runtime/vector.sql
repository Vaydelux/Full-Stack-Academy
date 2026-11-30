\set ON_ERROR_STOP on
CREATE EXTENSION IF NOT EXISTS vector;
SELECT extversion FROM pg_extension WHERE extname='vector';
CREATE TABLE vectors(id text PRIMARY KEY,tenant text NOT NULL,embedding vector(3) NOT NULL);
INSERT INTO vectors VALUES('a','alpha','[1,0,0]'),('b','alpha','[0.8,0.2,0]'),('c','alpha','[0,1,0]'),('x','beta','[1,0,0]');
CREATE INDEX vectors_cosine ON vectors USING hnsw(embedding vector_cosine_ops);
CREATE ROLE academy_vector NOLOGIN NOSUPERUSER NOBYPASSRLS;
GRANT SELECT ON vectors TO academy_vector;
ALTER TABLE vectors ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_read ON vectors FOR SELECT TO academy_vector USING(tenant='alpha');
DO $$ BEGIN
 BEGIN INSERT INTO vectors VALUES('bad','alpha','[1,0]'); RAISE EXCEPTION 'wrong dimension accepted'; EXCEPTION WHEN data_exception THEN NULL; END;
END $$;
SET ROLE academy_vector;
DO $$ BEGIN
 IF (SELECT array_agg(id ORDER BY distance,id) FROM (SELECT id, embedding <=> '[1,0,0]'::vector distance FROM vectors ORDER BY distance,id LIMIT 2) ranked) IS DISTINCT FROM ARRAY['a','b']::text[] THEN RAISE EXCEPTION 'exact nearest neighbors wrong'; END IF;
 IF EXISTS(SELECT 1 FROM vectors WHERE id='x') THEN RAISE EXCEPTION 'foreign vector visible'; END IF;
END $$;
SET enable_seqscan=off;
EXPLAIN (ANALYZE, COSTS OFF) SELECT id FROM vectors ORDER BY embedding <=> '[1,0,0]'::vector LIMIT 2;
DO $$ BEGIN
 IF (SELECT array_agg(id ORDER BY id) FROM (SELECT id FROM vectors ORDER BY embedding <=> '[1,0,0]'::vector LIMIT 2) approx) IS DISTINCT FROM ARRAY['a','b']::text[] THEN RAISE EXCEPTION 'indexed nearest neighbors wrong'; END IF;
END $$;
RESET enable_seqscan;
RESET ROLE;
\echo ACADEMY_SPECIALIZED_PASS 25.02.04
