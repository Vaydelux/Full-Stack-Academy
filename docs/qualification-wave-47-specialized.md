# Wave 47 specialized acceptance

Seven independently executed specialized jobs supplement the 23 local red-green exercises. Environment provisioning is isolated and credentials are disposable. Images use explicit version tags; only k6 is resolved to the local image ID at execution. Candidate dependency locks are disposable and not adopted. Scope limitations are recorded per exercise; no publication or external production claim.

- 15.03.01: Pinned Chromium and DOMPurify; benign synthetic content only; not exhaustive XSS or CSP qualification.
- 16.02.01: Real Redis on isolated loopback Docker container; bounded outage and reconnect only; no production failover claim.
- 18.03.01: Real disposable PostgreSQL, bound values and diagnostic forced index plan, not production performance.
- 19.04.01: Real k6, local synthetic loopback target, no capacity or production benchmark claim.
- 20.04.01: Hosted Linux sudo to nobody, isolated temporary synthetic file; no real secrets or system permission edits.
- 22.02.01: Bounded synthetic CPU sample and independent correctness, no speedup or heap retention claim.
- 25.03.01: Disposable PostgreSQL/PostGIS fixture, exact SRID contract and approximate geodesic result, not production GIS qualification.
