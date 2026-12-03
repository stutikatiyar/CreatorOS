<div align="center">

<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=0:0F071C,35:581C87,70:A855F7,100:EC4899&height=200&section=header&text=The%20API%20Atlas&fontSize=38&fontColor=FFFFFF&fontAlignY=40"/>

### ✦ Contracts · Authentication · Verification ✦

![CreatorOS](https://img.shields.io/badge/CREATOROS-ENGINEERING-9333EA?style=for-the-badge)
![Status](https://img.shields.io/badge/STATUS-LIVING_DOCUMENT-EC4899?style=for-the-badge)

[Home](../README.md) • [Architecture](ARCHITECTURE.md) • [Learning](LEARNING_LOG.md) • [API](API_DOCUMENTATION.md) • [Development](DEVELOPMENT_LOG.md) • [Debugging](ERROR_LOG.md)

</div>

---

> Updated: December 3, 2026 — Step 25 authentication checkpoint. Based on recorded implementation, terminal output and user-reported browser acceptance tests; not an independent source-code audit.

## 01 — API overview

Base URL: `http://localhost:8000` (local development). Swagger: `/docs`; OpenAPI schema: `/openapi.json`. JSON request bodies use `Content-Type: application/json`. The authentication mechanism is an opaque server-side session cookie, not a bearer JWT.

| Method | Path | Authentication | Success |
|---|---|---|---|
| GET | `/` | No | 200 |
| GET | `/api/health` | No | 200 |
| GET | `/api/health/db` | No | 200 |
| POST | `/api/auth/register` | No | 201 |
| POST | `/api/auth/login` | No | 200 |
| GET | `/api/auth/me` | Session | 200 |
| POST | `/api/auth/logout` | Optional session | 200 |

## 02 — Registration

`POST /api/auth/register`

```json
{"full_name":"Example User","email":"example@example.com","password":"ExamplePassword123!"}
```

| Field | Rules |
|---|---|
| full_name | String, trimmed, 2–100 characters |
| email | Valid EmailStr, normalized lowercase |
| password | String, 12–128 characters |

Returns HTTP 201 and the public user object. Duplicate email returns 409. Invalid input returns 422. Registration does not automatically create a login session. Email verification is not implemented.

## 03 — Public user response

Illustrative values, not actual account data:

```json
{
  "id":"00000000-0000-4000-8000-000000000001",
  "full_name":"Example User",
  "email":"example@example.com",
  "avatar_url":null,
  "is_active":true,
  "is_verified":false,
  "created_at":"2026-12-03T04:00:00Z",
  "updated_at":"2026-12-03T04:00:00Z"
}
```

The response excludes password_hash and session token hashes. UUID and timestamp formatting may vary according to serialization.

## 04 — Login

`POST /api/auth/login`

```json
{"email":"example@example.com","password":"ExamplePassword123!"}
```

Email must validate; password length is 1–128 characters for login. Valid active accounts receive HTTP 200, the public user object, and a cookie. Invalid credentials or inactive accounts receive HTTP 401 with the same generic credential message. Unverified active accounts are currently allowed.

Illustrative response header:

```http
Set-Cookie: creatoros_session=<opaque-token>; HttpOnly; Max-Age=604800; Path=/; SameSite=lax
Cache-Control: no-store
```

Secure is disabled for local HTTP; production requires it. Cookie name, expiry and Secure now come from centralized settings.

## 05 — Current user

`GET /api/auth/me`

Requires the session cookie. Returns the public user object and `Cache-Control: no-store`.

```mermaid
flowchart TD
  A[GET me] --> B{Cookie present?}
  B -->|No| C[401 Authentication required]
  B -->|Yes| D[Hash token and query session]
  D --> E{Unrevoked and unexpired?}
  E -->|No| F[401 Invalid or expired session]
  E -->|Yes| G{Active user exists?}
  G -->|No| H[401 Invalid or inactive account]
  G -->|Yes| I[200 Public user]
  classDef p fill:#4c1d95,stroke:#c084fc,color:#fff
  classDef e fill:#831843,stroke:#f9a8d4,color:#fff
  classDef s fill:#065f46,stroke:#6ee7b7,color:#fff
  class A,B,D,E,G p
  class C,F,H e
  class I s
```

## 06 — Logout

`POST /api/auth/logout`

No request body required. Revokes a valid session if supplied, deletes the cookie, and returns HTTP 200. Repeated logout is supported. Response:

```json
{"message":"Logged out successfully."}
```

```mermaid
sequenceDiagram
  participant C as Client
  participant A as API
  participant D as Database
  C->>A: POST logout with cookie
  A->>D: Revoke valid session
  A-->>C: 200 and delete cookie
  C->>A: Replay old token
  A->>D: Lookup valid session
  D-->>A: No valid session
  A-->>C: 401
```

## 07 — Health endpoints

`GET /` returns application name, welcome message and version. `GET /api/health` returns `{"status":"healthy","service":"creatoros-backend"}`. `GET /api/health/db` executes `SELECT 1` and returns:

```json
{"status":"healthy","database":"PostgreSQL","connection":"successful"}
```

Database connectivity failure returns 503 with `{"detail":"Database connection failed"}`. Health endpoints are local development diagnostics; review public exposure before deployment.

## 08 — Error contracts

| Status | Example detail |
|---|---|
| 401 | Invalid email or password. |
| 401 | Authentication required. |
| 401 | Invalid or expired session. |
| 401 | Invalid or inactive account. |
| 403 | CSRF validation failed. |
| 409 | An account with this email already exists. |
| 422 | Array of validation errors |
| 503 | Database connection failed |

Illustrative validation response:

```json
{"detail":[{"loc":["body","password"],"msg":"String should have at least 12 characters","type":"string_too_short"}]}
```

The custom validation handler returns location, message and type rather than raw input. Exact validation wording depends on installed Pydantic version.

## 09 — Reproducible PowerShell tests

Run from repository root with Docker services available. These commands create a disposable test account; do not use real passwords.

```powershell
$base = 'http://localhost:8000'
$email = "qa-$([guid]::NewGuid().ToString('N'))@example.com"
$password = 'ExamplePassword123!'
$register = @{full_name='QA User';email=$email;password=$password} | ConvertTo-Json
Invoke-RestMethod "$base/api/auth/register" -Method Post -ContentType 'application/json' -Body $register
$login = @{email=$email;password=$password} | ConvertTo-Json
Invoke-RestMethod "$base/api/auth/login" -Method Post -ContentType 'application/json' -Body $login -SessionVariable session
Invoke-RestMethod "$base/api/auth/me" -WebSession $session
Invoke-RestMethod "$base/api/auth/logout" -Method Post -WebSession $session
try { Invoke-RestMethod "$base/api/auth/me" -WebSession $session } catch { $_.Exception.Response.StatusCode }
```

Expected final status: 401. For explicit invalid-token testing:

```powershell
docker compose exec backend python -c "import httpx; r=httpx.get('http://127.0.0.1:8000/api/auth/me',cookies={'creatoros_session':'fake-token'}); print(r.status_code,r.text)"
```

## 10 — Historical verification matrix

| Test | Expected | Recorded state |
|---|---|---|
| Register | 201 | Passed |
| Duplicate email | 409 | Passed |
| Invalid email | 422 | Passed |
| Short registration password | 422 | Passed |
| Login | 200 | Passed |
| Wrong password | 401 | Passed |
| Unknown email | 401 | Passed |
| Missing cookie | 401 | Passed |
| Fake token | 401 | Passed |
| Valid session | 200 | Passed |
| Logout | 200 | Passed |
| Replay revoked token | 401 | Passed |
| Repeat logout | 200 | Passed |
| Expired session | 401 | Passed |
| Inactive account | 401 | Passed |
| CORS preflight | Allowed origin only | Passed |
| CSRF rejection | Reject unauthorized unsafe origins | Passed |

These are manual historical results, not automated CI coverage. The new PowerShell example above has not been executed in this documentation session.

## 11 — Implemented frontend integration

Illustrative equivalent of the implemented credentialed API client:

```typescript
const response = await fetch('http://localhost:8000/api/auth/me', {
  credentials: 'include',
});
if (!response.ok) throw new Error(`Request failed: ${response.status}`);
const user = await response.json();
```

Credentialed CORS and origin-based CSRF are now implemented and locally verified; browser integration passed 17 manual acceptance checks. Do not store the session token in localStorage. Future OAuth, media, transcription and creator analytics endpoints are not current API contracts.


## 12 — Current security contract (Step 24 complete)

- Browser origin: `http://localhost:8443`; API: `http://localhost:8000`. Use `credentials: "include"` for cookie requests. Keep hostname consistent.
- CORS permits credentials, GET/POST/PUT/PATCH/DELETE/OPTIONS and Content-Type from the configured frontend origin. Trusted preflight returns 200; untrusted preflight returns 400 without allow-origin.
- Unsafe requests with untrusted or null Origin return 403 with `{"detail":"CSRF validation failed."}` and no-store. Development permits absent Origin and local API origins; testing permits absent Origin; production requires trusted Origin. Safe methods bypass CSRF.
- Cookie defaults: creatoros_session, HttpOnly, SameSite=Lax, Path=/, max-age 604800 seconds, Secure=false locally. Production settings require Secure=true. Login, me and logout return Cache-Control: no-store. Registration does not automatically log in.
- Expired/revoked tokens: 401 Invalid or expired session. Inactive account with valid session: 401 Invalid or inactive account. Inactive login: generic credential error. Logout revokes server-side token and deletes cookie; repeated logout returns 200.

## 13 — Automated verification record

```powershell
docker compose exec backend python -m unittest discover -s tests -p "test_*.py" -v
```

| Suite / check | Actual result |
|---|---|
| Session lifecycle | 5/5, 0.972s independently |
| Auth regression | 20/20, 2.399s independently |
| Combined | 25/25, 3.344s, OK |
| Expiry override | 48.0 hours |
| Fixture cleanup | 0 remaining temporary users |

Regression cases: registration, duplicate, invalid email, short password, password storage, wrong password, nonexistent account, login cookie security, session token storage, missing cookie, invalid cookie, authenticated profile, logout/replay, repeated logout, trusted/untrusted preflight, untrusted registration/logout, null origin and DB health. Lifecycle cases: valid, expired, revoked, inactive account and inactive login. No browser or deployed HTTPS test is implied.


## 14 — Step 25 frontend API consumption

| File | Contract / responsibility |
|---|---|
| `src/config/env.ts` | Validate VITE_API_BASE_URL, require HTTPS in production mode, normalize trailing slash |
| `src/types/auth.ts` | UserRegisterRequest, UserLoginRequest, UserResponse, LogoutResponse |
| `src/lib/api-client.ts` | Generic JSON fetch wrapper; credentials include; 15-second default timeout; caller cancellation; reject redirects |
| `src/services/auth.service.ts` | register, login, getCurrentUser, logout |
| `src/context/AuthContext.tsx` | Restore session on mount, track user, coordinate auth operations |

The browser automatically handles the HttpOnly cookie; the client never reads or stores the raw token. Registration returns a user but does not authenticate; the UI directs the user to sign in. A 401 during session restoration is a guest state, not a service outage. A 401 during login is a form error. Other restoration failures display a retry screen.

| Client error | Meaning |
|---|---|
| ApiError | HTTP failure; status and sanitized validationErrors available |
| ApiNetworkError | Fetch failed, including connectivity or browser CORS failure |
| ApiTimeoutError | Client deadline exceeded; server work may still have happened |
| ApiResponseError | Successful response missing valid JSON |
| AbortError | Caller cancelled request |

TypeScript generic return types do not validate runtime response shape. This client is JSON-only; multipart uploads, streaming, empty successful responses and retries require separate design. Do not automatically retry mutations after ambiguous network failures. The OpenAPI validation schema still advertises optional input/ctx although the actual handler strips them (API-003); logout has no explicit response model.

## 15 — Final verification, Step 25

| Evidence | Result |
|---|---|
| API client browser checks | 6/6 (health, DB health, 404, 422, invalid endpoint, cancellation) |
| Auth service browser checks | 12/12 reported by user |
| Final backend regression rerun | 25 tests in 2.794s, OK |
| Final backend and DB health | healthy / healthy |
| Browser acceptance | 17/17 reported by user |

The final browser checks cover login, wrong password, visibility toggle, registration navigation, password mismatch and minimum length, duplicate email, new account registration/login, greeting/profile, refresh persistence, sidebar, theme, logout and protected refresh. The final 42 cases combine 25 automated backend tests and 17 manual browser checks; earlier component checks are separate, not additional coverage claims. No new backend endpoint was introduced by Step 25. No deployed HTTPS or automated browser suite was verified.

---
<div align="center">

**CreatorOS · Build with intention.**

[Return to README](../README.md)

<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=0:0F071C,35:581C87,70:A855F7,100:EC4899&height=100&section=footer"/>

</div>
