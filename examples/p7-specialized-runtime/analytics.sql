\set ON_ERROR_STOP on
CREATE TABLE events(id text PRIMARY KEY, tenant text NOT NULL, amount integer NOT NULL CHECK(amount>=0));
INSERT INTO events VALUES('a','alpha',10),('b','alpha',15),('c','beta',99);
CREATE MATERIALIZED VIEW daily_totals AS SELECT tenant,sum(amount) total FROM events GROUP BY tenant;
CREATE UNIQUE INDEX daily_tenant ON daily_totals(tenant);
DO $$ BEGIN IF (SELECT total FROM daily_totals WHERE tenant='alpha') IS DISTINCT FROM 25::bigint THEN RAISE EXCEPTION 'initial aggregate'; END IF; END $$;
INSERT INTO events VALUES('d','alpha',5);
DO $$ BEGIN IF (SELECT total FROM daily_totals WHERE tenant='alpha') IS DISTINCT FROM 25::bigint THEN RAISE EXCEPTION 'unexpected freshness'; END IF; END $$;
REFRESH MATERIALIZED VIEW CONCURRENTLY daily_totals;
DO $$ BEGIN
 IF (SELECT total FROM daily_totals WHERE tenant='alpha') IS DISTINCT FROM 30::bigint OR (SELECT total FROM daily_totals WHERE tenant='beta') IS DISTINCT FROM 99::bigint THEN RAISE EXCEPTION 'refresh mismatch'; END IF;
END $$;
\echo ACADEMY_SPECIALIZED_PASS 25.01.02
INSERT INTO events VALUES('d','alpha',5) ON CONFLICT(id) DO NOTHING;
DO $$ BEGIN IF (SELECT count(*) FROM events WHERE id='d') <> 1 THEN RAISE EXCEPTION 'duplicate event'; END IF; END $$;
\echo ACADEMY_SPECIALIZED_PASS 25.01.03
DO $$ BEGIN
 BEGIN INSERT INTO events VALUES('bad','alpha',-1); RAISE EXCEPTION 'negative amount accepted'; EXCEPTION WHEN check_violation THEN NULL; END;
 BEGIN INSERT INTO events VALUES(NULL,'alpha',0); RAISE EXCEPTION 'null accepted'; EXCEPTION WHEN not_null_violation THEN NULL; END;
END $$;
\echo ACADEMY_SPECIALIZED_PASS 25.01.07
