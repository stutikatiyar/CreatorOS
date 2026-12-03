<div align="center">

<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=0:0F071C,35:581C87,70:A855F7,100:EC4899&height=200&section=header&text=The%20Engineering%20Lab&fontSize=38&fontColor=FFFFFF&fontAlignY=40"/>

### ✦ Concepts · Experiments · Interview preparation ✦

![CreatorOS](https://img.shields.io/badge/CREATOROS-ENGINEERING-9333EA?style=for-the-badge)
![Status](https://img.shields.io/badge/STATUS-LIVING_DOCUMENT-EC4899?style=for-the-badge)

[Home](../README.md) • [Architecture](ARCHITECTURE.md) • [Learning](LEARNING_LOG.md) • [API](API_DOCUMENTATION.md) • [Development](DEVELOPMENT_LOG.md) • [Debugging](ERROR_LOG.md)

</div>

---

> Baseline: December 3, 2026. Based on recorded implementation and manual tests; not an independent source-code audit.

## 01 — Learning map

```mermaid
flowchart TD
  A[Engineering foundation] --> B[Python / HTTP]
  A --> C[Docker / networking]
  A --> D[SQL / ORM]
  B --> E[FastAPI / Pydantic]
  D --> F[Transactions / Alembic]
  E --> G[Authentication]
  F --> G
  C --> G
  G --> H[Browser security]
  H --> I[Future AI job pipelines]
  classDef learned fill:#4c1d95,stroke:#c084fc,color:#fff
  classDef next fill:#831843,stroke:#f9a8d4,color:#fff
  class A,B,C,D,E,F,G learned
  class H,I next
```

Learning records distinguish hands-on implementation from future study. A successful manual test is evidence of behavior, not proof of mastery.

## 02 — Python and dependency management

**Concept:** A virtual environment isolates Python packages; `python -m pip` uses the selected interpreter. Native dependencies can still be blocked by OS policy.

**Applied:** Created backend virtual environment, installed dependencies through the module invocation after pip.exe was blocked, and moved backend execution into Docker after native Argon2 loading failed.

**Practice:** Run `python -m pip --version` and compare interpreter paths. Explain why Docker solves runtime reproducibility rather than repairing Windows policy.

## 03 — Docker and networking

| Concept | CreatorOS example |
|---|---|
| Image | Python 3.12 slim plus backend dependencies and source |
| Container | Running FastAPI or PostgreSQL process |
| Compose | Declarative service, network and storage configuration |
| Bridge network | Backend resolves database by service name `db` |
| Port mapping | Host 5433 maps to container 5432 |
| Named volume | Persistent PostgreSQL data |
| Bind mount | Host migration source exposed at `/app` |

```mermaid
flowchart LR
  D[Dockerfile] --> I[Image] --> C[Container]
  E[Compose environment] --> C
  V[(Named volume)] --- C
  H[Host source] -. Bind mount when requested .-> C
  classDef p fill:#4c1d95,stroke:#c084fc,color:#fff
  class D,I,C,E,H,V p
```

**Experiment:** `docker compose ps`, `docker compose logs --tail=50 backend`, and `docker compose exec backend python --version`.

**Interview:** Rebuilding updates the image; recreating replaces a container; restarting restarts the existing container. None automatically rotates a stored database password.

## 04 — HTTP and FastAPI

HTTP is a request-response protocol. Methods communicate operation semantics; status codes communicate outcomes. JSON is a serialization format, not a Python dictionary.

```mermaid
flowchart LR
  A[HTTP request] --> B[Pydantic schema] --> C[Router] --> D[Service] --> E[Database]
  E --> F[Response schema] --> G[HTTP response]
  classDef p fill:#701a75,stroke:#f0abfc,color:#fff
  class A,B,C,D,E,F,G p
```

**Applied:** Registration, login, protected profile, logout and health endpoints. FastAPI generates OpenAPI documentation at `/docs`. Request validation rejects malformed input; a custom handler excludes raw input from validation error responses.

**Dependency injection:** `Depends(get_db)` supplies a request-scoped SQLAlchemy session; `Depends(get_current_user)` enforces authentication before the protected handler runs. A generator dependency uses `finally` to close the session.

**Interview:** A schema is the external contract, a model represents persistence, and a service implements business operations. Keeping these separate reduces coupling.

## 05 — SQLAlchemy and PostgreSQL

SQLAlchemy maps Python objects to relational rows. The engine manages database connectivity; the session tracks work and transactions. `select()` constructs a query, `commit()` persists a transaction, `rollback()` abandons failed work, and `refresh()` reloads database-generated fields.

```mermaid
stateDiagram-v2
  [*] --> SessionOpened
  SessionOpened --> PendingChanges
  PendingChanges --> Committed : commit succeeds
  PendingChanges --> RolledBack : failure
  Committed --> Closed
  RolledBack --> Closed
  Closed --> [*]
```

**Applied:** User and session models, unique email index, foreign key, transaction rollback, database health query. A preliminary email lookup improves feedback, but only a database uniqueness constraint protects concurrent registration races reliably.

**Practice:** Inspect tables using `docker compose exec db psql -U creatoros -d creatoros_db -c "\dt"`. Explain primary key versus unique constraint versus foreign key. Avoid printing password hashes or session tokens unnecessarily.

## 06 — Alembic

Alembic compares model metadata with the existing schema to propose migrations. A revision is a versioned transition, not a database backup. Review autogenerated operations before applying them.

```mermaid
flowchart LR
  A[Model change] --> B[Autogenerate] --> C[Review revision] --> D[Upgrade] --> E[Verify schema]
  classDef p fill:#4c1d95,stroke:#c084fc,color:#fff
  class A,B,C,D,E p
```

**Applied:** Users and user_sessions migrations. Used a temporary bind mount so generated revisions survive container removal.

**Practice:** `docker compose exec backend python -m alembic current` and `docker compose exec backend python -m alembic history`.

## 07 — Configuration and secrets

Pydantic Settings reads configuration from environment variables and the local dotenv file when available. Docker Compose injects environment variables into containers. SQLAlchemy URL construction avoids manually concatenating credentials. Cached settings avoid repeatedly constructing the settings object.

**Applied:** Environment template, database settings, session settings and production secure-cookie validator. Real `.env` remains untracked. The database password incident demonstrated the difference between runtime configuration and persistent role state.

**Applied:** All session consumers use centralized settings; aliases removed. Review validation error logging for secrets remains pending.

## 08 — Passwords and sessions

```mermaid
flowchart TD
  P[Human password] --> A[Argon2id + salt] --> H[(Password hash)]
  R[32 random bytes] --> T[URL-safe token] --> S[SHA-256] --> D[(Session hash)]
  T --> C[HttpOnly cookie]
  classDef pink fill:#831843,stroke:#f9a8d4,color:#fff
  classDef purple fill:#4c1d95,stroke:#c084fc,color:#fff
  class P,A,H pink
  class R,T,S,D,C purple
```

Hashing is one-way; encryption is reversible with a key. Passwords need expensive hashing because humans choose guessable secrets. Random session tokens have high entropy and can use a fast cryptographic hash for lookup. A salt makes identical passwords produce different hashes. A dummy password hash reduces obvious timing differences for nonexistent accounts; it does not guarantee identical response times.

**Applied:** Argon2id hashing, credential verification, random token generation, SHA-256 storage, expiry and revocation. Verified missing/fake/revoked token rejection and logout. Explicit expired-session and inactive-account tests now pass.

## 09 — Browser security (implemented locally)

An origin includes scheme, host and port. `http://localhost:8443` and `http://localhost:8000` are different origins but generally same-site. CORS controls browser cross-origin access to responses; CSRF concerns unwanted authenticated actions. HttpOnly limits script access to cookies but does not stop scripts from issuing authenticated requests. Secure restricts cookie transmission to secure contexts, subject to browser localhost behavior. SameSite=Lax reduces some cross-site cookie sending, not every CSRF risk.

**Applied:** Exact-origin credentialed CORS, preflight and unsafe-request origin checks implemented and verified. Next exercise: browser requests with `credentials: "include"`.

## 10 — Git and build tooling

Working tree → staging area → local commit → remote repository. `git diff --cached` reviews staged changes; `.gitignore` does not untrack files already committed. `.gitattributes` defines text and filter handling. Figma Make site.json is a build dependency, not disposable cache.

**Applied:** Initialized Git, removed a staged source archive, addressed line-ending warnings, retained nested attributes and Figma metadata, pushed baseline. `pnpm build` succeeded; future Vite native-loader warning remains.

## 11 — Interview revision bank

| Question | Answer anchor |
|---|---|
| Why FastAPI? | Typed validation, OpenAPI, dependency injection; framework choice does not make blocking work asynchronous. |
| Why PostgreSQL? | Constraints, transactions, relational data and concurrent access. |
| Why ORM? | Mapping and query construction; still inspect SQL and indexes. |
| Why Alembic? | Reviewable versioned schema changes. |
| Why Argon2id? | Memory-hard password hashing raises offline guessing cost. |
| Why opaque sessions? | Server-side control and immediate revocation, with lookup cost. |
| Why hash session tokens? | Database exposure should not directly reveal usable bearer tokens. |
| Why dummy hash? | Reduce obvious nonexistent-account timing differences. |
| Why 409 for duplicate email? | Conflict with existing resource state. |
| Why 422? | Request content fails validation. |
| Why 503 for DB health? | Application dependency unavailable. |
| Why did local psql succeed? | Trust authentication did not test the network password. |
| Why preserve .figma? | Direct Vite import and reproducible build configuration. |

## 12 — Self-assessment and future learning

- [ ] Explain the entire login flow without reading code.
- [ ] Draw the Docker network and explain both database ports.
- [ ] Explain the credential incident and why volume deletion was unnecessary.
- [ ] Write automated auth tests with an isolated test database.
- [x] Implement and test CORS and CSRF defenses locally.
- [ ] Learn FFmpeg media streams and audio extraction.
- [ ] Benchmark Faster Whisper on CPU: latency, memory, accuracy and model size.
- [ ] Learn background job states, retries, idempotency and cancellation.
- [ ] Evaluate embeddings, retrieval and LLM output quality before adding RAG.

## 13 — Learning entry template

For each concept record: date, definition in your own words, implementation file, experiment, observed result, misconception corrected, interview question and remaining uncertainty. Link debugging incidents rather than duplicating them.


## 14 — Step 24 applied engineering lessons

| Concept | Implementation and experiment |
|---|---|
| Single source of truth | settings controls expiry, cookie name and Secure. Temporary aliases kept consumers compatible, then removed. |
| Fail-fast validation | 0-day expiry rejected; insecure production cookie settings rejected at settings creation. |
| UTC and expiry | timezone-aware timestamps; two-day override yielded 48.0 hours. Existing rows retain their original expiry. |
| Dependency injection | get_current_user receives cookie and request-scoped DB session; verifies token and active user. |
| Identity map | db.get uses primary key and may reuse ORM objects; fresh request sessions observe committed account changes. |
| Middleware order | Last-added CORS wraps CSRF among user middleware; preflight handled before unsafe route logic. |
| CORS vs CSRF vs XSS | CORS governs browser response access; CSRF checks unwanted unsafe requests; HttpOnly limits script access to cookies, not authenticated script actions. |
| Defense in depth | Validation, hashing, token lookup, expiry, revocation and active-account checks address different risks. |
| Test fixture and isolation | unittest setUp creates unique user/client; addCleanup executes in reverse registration order, even after ordinary failures. |
| Integration vs component tests | Standalone CSRF passed but missing registration caused runtime assertion failure; verify application wiring. |
| Regression testing | Discover both test modules with one command; 25 cases passed in 3.344s. |
| Idempotency | Repeated logout succeeds without additional meaningful state change. |
| Enumeration | Generic login error and dummy hash reduce disclosure; duplicate registration 409 still reveals account existence. |
| Dependency management | pip check validates metadata; TestClient deprecation does not mean broken requirements. Real HTTPX avoids that path. |
| Docker rebuild | COPY . . embeds source at build time; restart alone does not incorporate changed files. |

### Interview practice — explain, do not memorize

**Why SHA-256 for tokens but Argon2id for passwords?** Random tokens have high entropy; passwords are human chosen and need expensive guessing resistance.

**Why can an unexpired session still return 401?** Account state is checked independently; inactive accounts are denied even when the token is valid.

**Why test an untrusted logout followed by me?** A 403 alone is insufficient; the subsequent 200 proves the rejected operation did not revoke the session.

**Why does CORS not replace CSRF?** A browser may send certain cross-origin requests even if scripts cannot read responses. Origin checks prevent unsafe state changes from untrusted origins.

**Why use a dedicated test database later?** Unique fixtures reduce interference but cannot guarantee cleanup after abrupt termination or prevent misconfiguration against valuable data.

**What does 25/25 mean?** All defined assertions passed in the recorded run; it does not measure statement coverage, prove absence of vulnerabilities or establish production readiness.

**Practical exercise:** run `docker compose exec backend python -m unittest discover -s tests -p "test_*.py" -v` after each auth change. Explain the CSRF incident from [ERROR_LOG.md](ERROR_LOG.md) using symptom, hypothesis, evidence, fix and verification.

---
<div align="center">

**CreatorOS · Build with intention.**

[Return to README](../README.md)

<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=0:0F071C,35:581C87,70:A855F7,100:EC4899&height=100&section=footer"/>

</div>
