<div align="center">

<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=0:0F071C,35:581C87,70:A855F7,100:EC4899&height=200&section=header&text=Inside%20CreatorOS&fontSize=38&fontColor=FFFFFF&fontAlignY=40"/>

### ✦ System design · Decisions · Trade-offs ✦

![CreatorOS](https://img.shields.io/badge/CREATOROS-ENGINEERING-9333EA?style=for-the-badge)
![Status](https://img.shields.io/badge/STATUS-LIVING_DOCUMENT-EC4899?style=for-the-badge)

[Home](../README.md) • [Architecture](ARCHITECTURE.md) • [Learning](LEARNING_LOG.md) • [API](API_DOCUMENTATION.md) • [Development](DEVELOPMENT_LOG.md) • [Debugging](ERROR_LOG.md)

</div>

---

> Updated: December 3, 2026 — Step 25 authentication checkpoint. Based on recorded implementation, terminal output and user-reported browser acceptance tests; not an independent source-code audit.

## 01 — System boundaries

CreatorOS is an AI-assisted creator platform under development. The current foundation consists of a React frontend scaffold and a Dockerized FastAPI authentication backend with PostgreSQL persistence. The frontend is connected to the authentication API; local registration, login, session restoration and logout are verified.

```mermaid
flowchart LR
  U([Creator]) --> F[React 19 / Vite / Tailwind]
  F -->|Credentialed fetch| A[FastAPI :8000]
  T[Swagger / HTTP client] --> A
  A --> R[Auth router]
  R --> S[Auth and session services]
  R --> D[Authentication dependency]
  D --> S
  S --> O[SQLAlchemy / psycopg]
  O --> P[(PostgreSQL 16)]
  M[Alembic] --> P
  classDef ui fill:#701a75,stroke:#f0abfc,color:#fff
  classDef api fill:#4c1d95,stroke:#c084fc,color:#fff
  classDef data fill:#164e63,stroke:#67e8f9,color:#fff
  class U,F ui
  class A,R,S,D,T api
  class O,P,M data
```

## 02 — Technology choices

| Layer | Technology | Responsibility | Trade-off |
|---|---|---|---|
| UI | React 19, TypeScript | Interactive typed components | Requires client state management |
| Build | Vite, pnpm | Development and bundling | Figma configuration dependency |
| Styling | Tailwind v4 | Utility-based design | Requires consistent design conventions |
| API | FastAPI, Pydantic | Routing, validation, OpenAPI | Blocking work needs appropriate execution strategy |
| ORM | SQLAlchemy 2 | Queries and transactions | Abstraction does not remove SQL knowledge |
| Driver | psycopg 3 | PostgreSQL protocol | Connection configuration required |
| Database | PostgreSQL 16 | Relational persistent state | Operational overhead compared with SQLite |
| Migrations | Alembic | Versioned schema evolution | Generated revisions need review |
| Security | pwdlib / Argon2id | Password hashing | CPU and memory cost |
| Runtime | Docker Compose | Reproducible local services | Image rebuilds and resource overhead |

## 03 — Repository architecture

```mermaid
flowchart TD
  ROOT[CreatorOS] --> UI[src/]
  ROOT --> BE[backend/]
  ROOT --> DOC[docs/]
  ROOT --> INF[compose.yaml / .env.example]
  ROOT --> FIG[.figma/]
  UI --> APP[App.tsx / main.tsx / index.css]
  BE --> MAIN[main.py]
  BE --> PKG[app/]
  BE --> MIG[alembic/]
  PKG --> ROUT[routers/auth.py]
  PKG --> CORE[core/security.py / dependencies.py]
  PKG --> SERV[services/auth_service.py / session_service.py]
  PKG --> MOD[models/user.py / session.py]
  PKG --> SCH[schemas/user.py]
  PKG --> CONF[config.py / database.py]
  classDef root fill:#701a75,stroke:#f0abfc,color:#fff
  classDef layer fill:#4c1d95,stroke:#c084fc,color:#fff
  class ROOT root
  class UI,BE,DOC,INF,FIG,PKG layer
```

Routers translate HTTP requests into service calls. Schemas validate external data. Models describe persistent entities. Services own authentication operations. Dependencies resolve the current user and database session. This is a layered modular monolith, not a microservice system.

## 04 — Runtime topology

```mermaid
flowchart LR
  subgraph Host[Windows host]
    B[Browser :8443]
    H[HTTP client :8000]
  end
  subgraph Docker[Docker Compose bridge network]
    A[backend :8000]
    P[(db :5432)]
    V[(postgres_data volume)]
    A -->|db:5432| P
    P --- V
  end
  H -->|127.0.0.1:8000| A
  B -->|Credentialed HTTP| A
  classDef purple fill:#4c1d95,stroke:#c084fc,color:#fff
  classDef teal fill:#164e63,stroke:#67e8f9,color:#fff
  class A,B,H purple
  class P,V teal
```

Host PostgreSQL port: 5433. Container PostgreSQL port: 5432. The backend uses `db` as the database hostname, not localhost. Both published ports are bound to loopback. Compose waits for database health before starting the backend, but readiness does not guarantee valid application credentials. Source is copied into the backend image; rebuild after changes. Migration generation uses a temporary bind mount to preserve revision files.

## 05 — Database design

```mermaid
erDiagram
  USERS ||--o{ USER_SESSIONS : owns
  USERS {
    uuid id PK
    string full_name
    string email UK
    string password_hash
    string avatar_url
    boolean is_active
    boolean is_verified
    datetime created_at
    datetime updated_at
  }
  USER_SESSIONS {
    uuid id PK
    uuid user_id FK
    string token_hash UK
    datetime created_at
    datetime expires_at
    datetime revoked_at
  }
```

- Email is unique and indexed; application normalization uses lowercase.
- Session token hashes are unique and indexed; user ID and expiry are indexed.
- User deletion cascades to sessions at the database level.
- Timestamps use timezone-aware database columns; session expiry is calculated in UTC.
- SQLAlchemy engine uses pre-ping, pool size 5 and overflow 5 per process. Request-scoped sessions are closed in a dependency finalizer.
- Revisions `159c5af6eaa0` and `6a3337b25451` create the two tables.

## 06 — Authentication lifecycle

```mermaid
sequenceDiagram
  autonumber
  participant C as HTTP client
  participant A as Auth router
  participant S as Services
  participant P as PostgreSQL
  C->>A: POST register
  A->>S: Validate and register
  S->>S: Argon2id password hash
  S->>P: Insert user
  A-->>C: 201 public user fields
  C->>A: POST login
  A->>S: Verify credentials
  S->>P: Find user
  S->>S: Generate random token and SHA-256 hash
  S->>P: Store hash and expiry
  A-->>C: 200 + HttpOnly cookie
  C->>A: GET me with cookie
  A->>P: Find valid session and active user
  A-->>C: 200 public user fields
  C->>A: POST logout
  A->>P: Set revoked_at
  A-->>C: Delete cookie
```

Passwords use a slow memory-hard hash; random session tokens use SHA-256 because they already have high entropy. The raw token is sent in the cookie, not stored in the database. Login currently permits unverified active accounts. Session expiry is currently seven days. Cookie flags: HttpOnly, SameSite=Lax, Path=/, Secure=false for local HTTP. Session service, dependency and router now consume centralized settings directly; compatibility aliases removed.

## 07 — Architecture decision records

| ADR | Decision | Alternatives and consequences |
|---|---|---|
| 001 | Modular monolith | Microservices would introduce premature network and deployment complexity. |
| 002 | PostgreSQL | SQLite is simpler but PostgreSQL supports the intended relational multi-user platform. |
| 003 | Server-side opaque sessions | JWTs can reduce lookup needs but immediate revocation requires additional design. Sessions simplify revocation at the cost of a database lookup. |
| 004 | Argon2id | Fast hashes are inappropriate for passwords; memory-hard hashing increases guessing cost and server resource use. |
| 005 | Docker-first backend | Native Windows Argon2 loading was blocked; Linux containers provided a verified workaround. |
| 006 | Alembic | Automatic table creation alone does not track schema evolution. |
| 007 | Preserve Figma metadata | Vite imports site.json directly; removing it would risk fresh-clone builds. |
| 008 | CPU-first development | Avoid assuming a GPU; benchmark models before choosing deployment hardware. |

## 08 — Planned AI architecture (not implemented)

```mermaid
flowchart TD
  C[Creator UI] --> A[API / authorization]
  A --> J[Job submission]
  J --> Q[Proposed queue]
  Q --> W[CPU-first workers]
  W --> M[Media extraction / transcription]
  W --> L[LLM-assisted scripts / bio / SEO]
  M --> S[Proposed artifact storage]
  L --> S
  W --> P[(Job metadata)]
  A --> P
  A --> S
  classDef future fill:#35134b,stroke:#e879f9,color:#fff,stroke-dasharray:5 5
  class J,Q,W,M,L,S,P future
```

Candidate tools include FFmpeg and Faster Whisper. Queue, object storage, model provider and retrieval architecture remain undecided. Long-running work should not block API request handling. OAuth social connections must be separate from core account authentication, with scoped tokens and provider-specific consent. Evaluate API access restrictions before promising integrations.

## 09 — Security and operational gaps

CORS, origin-based CSRF and 25 automated integration tests are implemented and verified locally. Rate limiting, verification/reset flows, session cleanup, HTTPS deployment, dedicated test database, backup/restore and observability remain pending. CORS is not a substitute for CSRF protection. No production-readiness claim is made. Future uploads need size/type validation, isolated processing, ownership checks and retention controls.

## 10 — Interview defense

**Why not microservices?** Current scale and team size do not justify distributed complexity. Module boundaries allow later extraction if measured needs arise.

**Why a database session per request?** It bounds transaction and connection lifetimes; the engine pool can reuse connections.

**Why does logout revoke a database row?** Cookie deletion alone cannot invalidate a copied token.

**Why did healthy PostgreSQL still fail?** Process readiness and credential validity are different checks; existing volume state retained a mismatched role password. See [DB-003](ERROR_LOG.md).


## 11 — Implemented security pipeline and configuration

```mermaid
flowchart TD
 C[HTTP client] --> O[CORS middleware]
 O --> S[CSRF middleware]
 S --> R[Auth router]
 R --> V[Validation and auth services]
 R --> U[Current user dependency]
 U --> T[Session service]
 V --> D[SQLAlchemy / PostgreSQL]
 T --> D
 classDef p fill:#581c87,stroke:#c084fc,color:#fff
 class C,O,S,R,V,U,T,D p
```

CORS is outermost among user middleware; it handles preflight and decorates normal downstream responses. CSRF checks unsafe request origins before routes execute. Safe methods GET, HEAD, OPTIONS bypass CSRF. Development permits missing Origin and local API origins on port 8000; testing permits missing Origin; production requires the configured trusted origin for unsafe requests. Null and untrusted origins are rejected. CORS is not authentication and does not constrain non-browser clients.

| Setting | Local value / constraint | Consumer |
|---|---|---|
| APP_ENV | development; development/testing/production | Settings validator, CSRF |
| FRONTEND_ORIGIN | http://localhost:8443 | CORS, CSRF |
| SESSION_EXPIRY_DAYS | 7; 1–30 | Session service, cookie max-age |
| SESSION_COOKIE_NAME | creatoros_session | Router and dependency |
| SESSION_COOKIE_SECURE | false locally; required true in production | Cookie creation/deletion |

Configuration is cached per process; changes require process recreation or a new process. Expiry changes affect new sessions, not stored expiry timestamps. Two-day override verified at 48 hours. Cookie name override verified in OpenAPI. Login/me/logout return no-store. No raw session token stored in DB or localStorage design.

## 12 — Testing architecture and additional ADRs

| ADR | Decision | Trade-off |
|---|---|---|
| 009 | Direct centralized settings consumers | Remove duplicate aliases after compatible migration; restart processes for configuration changes. |
| 010 | Exact-origin credentialed CORS plus origin-based CSRF | Browser access and unsafe request checks are separate; production clients must send trusted Origin. |
| 011 | unittest + real HTTPX integration tests | No extra test dependency; requires running API and DB; not isolated from development DB. |

`backend/tests/test_session_lifecycle.py` (5 cases) and `backend/tests/test_auth_regression.py` (20 cases) create unique temporary users and register cleanup callbacks. Foreign-key cascade removes associated sessions. Combined run 25/25 in 3.344 seconds, zero temporary users remaining. A crash can bypass cleanup. Dedicated DB, browser automation and CI remain future work.

The frontend source archive supplied at this checkpoint is the original scaffold only; current backend architecture is reconstructed from implementation history and terminal verification, not independently audited source.


## 13 — Frontend authentication architecture (Step 25)

```mermaid
flowchart TD
  M[main.tsx / StrictMode] --> P[AuthProvider]
  P --> A[App / ProtectedRoute]
  A -->|Guest| G[AuthPage]
  G --> L[LoginPage]
  G --> R[RegisterPage]
  A -->|Authenticated| W[CreatorWorkspace]
  A -->|Session failure| E[Retry screen]
  L --> H[useAuth]
  R --> H
  W --> H
  H --> P
  P --> S[auth.service.ts]
  S --> C[api-client.ts]
  C --> F[FastAPI]
  F --> D[(PostgreSQL)]
  classDef p fill:#581c87,stroke:#c084fc,color:#fff
  class M,P,A,G,L,R,W,H,S,C,F p
```

`env.ts` centralizes public frontend configuration; `auth.ts` defines typed request and response contracts. The API client handles transport; the service maps domain operations to endpoints. Context owns session state; the custom hook enforces provider usage. The route guard chooses loading, retry, guest or authenticated content. AuthPage switches forms through typed callback props without a router. App wraps the original Figma workspace, which unmounts on logout; local theme preference persists separately in localStorage. User name, email, initials and greeting use authenticated user data. Simulated upload timers are cleaned up on unmount; media processing is not implemented.

| State | Responsibility |
|---|---|
| user / isAuthenticated | Public user object and derived authentication flag |
| isLoading / sessionError | Session verification only |
| isSubmitting / error | Login, registration and logout operations |
| operationInProgress ref | Synchronous guard against overlapping mutations |
| refreshController ref | Abort obsolete session verification |

Separating verification and mutation state prevents a failed login from replacing the form with the session retry screen. StrictMode remains enabled. AbortController cancels client requests, not necessarily server execution. Cross-tab synchronization, automatic expiry reconciliation and ambiguous mutation outcomes remain unhandled.

| ADR | Decision | Trade-off |
|---|---|---|
| 012 | Native Fetch and typed service layer | No Axios dependency; runtime response validation and multipart support remain future work |
| 013 | Context + custom hook | Shared auth state without external store; provider changes can rerender consumers |
| 014 | Separate verification and mutation state | Avoid form unmount on ordinary submission; more explicit state transitions |
| 015 | State-based auth navigation | No router dependency; no deep links or browser history, refresh defaults to login |
| 016 | Protected workspace boundary | Unmount resets local component state; backend authorization still mandatory for future resources |
| 017 | HTTPS production frontend config | Local HTTP production preview may fail at runtime; development mode remains supported |

Final local verification: 25 automated backend tests in 2.794s and 17 manual browser acceptance checks. Future media architecture in section 08 remains proposed; upload storage, ownership, worker isolation, queue and model decisions are not implemented.

---
<div align="center">

**CreatorOS · Build with intention.**

[Return to README](../README.md)

<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=0:0F071C,35:581C87,70:A855F7,100:EC4899&height=100&section=footer"/>

</div>
