\set ON_ERROR_STOP on
CREATE EXTENSION IF NOT EXISTS postgis;
SELECT postgis_full_version();
CREATE TABLE places(id text PRIMARY KEY,tenant text NOT NULL,point geography(Point,4326) NOT NULL);
INSERT INTO places VALUES('near','alpha',ST_SetSRID(ST_MakePoint(-179.9,0),4326)),('far','alpha',ST_SetSRID(ST_MakePoint(170,0),4326)),('foreign','beta',ST_SetSRID(ST_MakePoint(179.9,0),4326));
DO $$ DECLARE rejected boolean:=false; BEGIN
 IF NOT EXISTS(SELECT 1 FROM places WHERE ST_SRID(point::geometry)=4326 AND GeometryType(point::geometry)='POINT') THEN RAISE EXCEPTION 'geography type'; END IF;
 BEGIN INSERT INTO places VALUES('bad','alpha',ST_SetSRID(ST_MakePoint(1,1),3857)); EXCEPTION WHEN OTHERS THEN rejected:=true; RAISE NOTICE 'Projected geography rejected: % %',SQLSTATE,SQLERRM; END;
 IF NOT rejected THEN RAISE EXCEPTION 'projected SRID accepted'; END IF;
END $$;
\echo ACADEMY_SPECIALIZED_PASS 25.03.01
CREATE ROLE academy_geo NOLOGIN NOSUPERUSER NOBYPASSRLS;
GRANT SELECT ON places TO academy_geo;
ALTER TABLE places ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_read ON places FOR SELECT TO academy_geo USING(tenant='alpha');
INSERT INTO places SELECT 'f'||i,'alpha',ST_SetSRID(ST_MakePoint(20+(i%20)*0.01,20+(i%30)*0.01),4326) FROM generate_series(1,5000) i;
ANALYZE places;
SET ROLE academy_geo;
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF) SELECT id FROM places WHERE ST_DWithin(point,ST_SetSRID(ST_MakePoint(179.9,0),4326)::geography,30000);
DO $$ BEGIN
 IF (SELECT array_agg(id ORDER BY id) FROM places WHERE ST_DWithin(point,ST_SetSRID(ST_MakePoint(179.9,0),4326)::geography,30000)) IS DISTINCT FROM ARRAY['near']::text[] THEN RAISE EXCEPTION 'unindexed spatial filter'; END IF;
END $$;
RESET ROLE;
CREATE INDEX places_gist ON places USING gist(point);
ANALYZE places;
SET ROLE academy_geo;
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF) SELECT id FROM places WHERE ST_DWithin(point,ST_SetSRID(ST_MakePoint(179.9,0),4326)::geography,30000);
DO $$ BEGIN
 IF (SELECT array_agg(id ORDER BY id) FROM places WHERE ST_DWithin(point,ST_SetSRID(ST_MakePoint(179.9,0),4326)::geography,30000)) IS DISTINCT FROM ARRAY['near']::text[] THEN RAISE EXCEPTION 'indexed spatial filter'; END IF;
END $$;
\echo ACADEMY_SPECIALIZED_PASS 25.03.02
DO $$ DECLARE meters double precision; BEGIN
 SELECT ST_Distance(point,ST_SetSRID(ST_MakePoint(179.9,0),4326)::geography) INTO STRICT meters FROM places WHERE id='near';
 IF NOT (meters BETWEEN 22000 AND 22500) THEN RAISE EXCEPTION 'antimeridian distance %',meters; END IF;
END $$;
\echo ACADEMY_SPECIALIZED_PASS 25.03.03
RESET ROLE;
CREATE TABLE fences(id text PRIMARY KEY,tenant text NOT NULL,shape geometry(Polygon,4326) NOT NULL CHECK(ST_IsValid(shape)));
INSERT INTO fences VALUES('one','alpha',ST_GeomFromText('POLYGON((0 0,2 0,2 2,0 2,0 0))',4326)),('foreign','beta',ST_GeomFromText('POLYGON((0 0,2 0,2 2,0 2,0 0))',4326));
DO $$ BEGIN
 BEGIN INSERT INTO fences VALUES('invalid','alpha',ST_GeomFromText('POLYGON((0 0,2 2,2 0,0 2,0 0))',4326)); RAISE EXCEPTION 'self intersection accepted'; EXCEPTION WHEN check_violation THEN NULL; END;
END $$;
\echo ACADEMY_SPECIALIZED_PASS 25.03.05
GRANT SELECT ON fences TO academy_geo;
ALTER TABLE fences ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_read ON fences FOR SELECT TO academy_geo USING(tenant='alpha');
SET ROLE academy_geo;
DO $$ BEGIN
 IF (SELECT array_agg(id ORDER BY id) FROM fences WHERE ST_Covers(shape,ST_SetSRID(ST_MakePoint(0,1),4326))) IS DISTINCT FROM ARRAY['one']::text[] THEN RAISE EXCEPTION 'boundary or tenant mismatch'; END IF;
 IF EXISTS(SELECT 1 FROM fences WHERE ST_Covers(shape,ST_SetSRID(ST_MakePoint(3,3),4326))) THEN RAISE EXCEPTION 'outside point accepted'; END IF;
END $$;
RESET ROLE;
\echo ACADEMY_SPECIALIZED_PASS 25.03.06
