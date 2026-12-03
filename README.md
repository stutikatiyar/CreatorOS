
# CreatorOS

An AI-powered creator workspace designed to bring content creation, media processing, automation, and creator intelligence into a unified platform.

CreatorOS aims to reduce the need for creators to switch between multiple applications by integrating AI-powered content tools, media processing pipelines, analytics, and intelligent automation.

## Project Status

CreatorOS is currently under active development.

The foundational backend infrastructure, database architecture, authentication services, and frontend interface have been implemented.

Frontend authentication integration and AI-powered processing modules are currently under development.

## Features

### Implemented

- React and TypeScript frontend
- FastAPI REST API backend
- PostgreSQL database integration
- SQLAlchemy ORM
- Alembic database migrations
- User registration and authentication
- Argon2id password hashing
- Database-backed session management
- HTTP-only authentication cookies
- Protected API endpoints
- Session expiration and revocation
- Docker-based backend infrastructure
- Application and database health checks

### Planned

#### Media Processing

- Video-to-audio extraction
- Audio amplification
- Background noise reduction
- AI-powered audio transcription
- Automatic caption generation
- Subtitle generation
- Video processing and analysis

#### Content Intelligence

- AI script generation
- Hook generation and analysis
- Social media bio analysis
- Bio optimization
- Caption generation
- SEO keyword recommendations
- Reel performance analysis

#### Creator Management

- Content planning calendar
- Social media analytics
- Creator dashboard
- Content performance tracking
- Social account integrations

#### Artificial Intelligence

- Retrieval-Augmented Generation (RAG)
- Personalized creator memory
- AI-powered recommendations
- Agentic content workflows
- Intelligent content automation

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, TypeScript |
| Styling | Tailwind CSS v4 |
| Build Tool | Vite |
| Package Manager | pnpm |
| Backend | Python 3.12, FastAPI |
| Validation | Pydantic |
| Database | PostgreSQL 16 |
| ORM | SQLAlchemy 2 |
| Database Driver | psycopg |
| Database Migrations | Alembic |
| Password Security | Argon2id |
| Authentication | Server-side sessions |
| Containerization | Docker, Docker Compose |
| Version Control | Git, GitHub |

## System Architecture

```mermaid
flowchart TD
    U[Creator]
    F[React Frontend]
    A[FastAPI Backend]
    R[API Routers]
    S[Service Layer]
    SEC[Security Layer]
    ORM[SQLAlchemy ORM]
    DB[(PostgreSQL)]
    M[Alembic Migrations]

    U --> F
    F -. Integration in progress .-> A
    A --> R
    R --> S
    S --> SEC
    S --> ORM
    ORM --> DB
    M --> DB
```

The backend follows a layered architecture to separate API routing, business logic, security, validation, and database operations.

## Authentication Architecture

CreatorOS uses database-backed session authentication instead of JWT-based authentication.

```mermaid
sequenceDiagram
    participant C as Client
    participant A as FastAPI
    participant S as Auth Service
    participant D as PostgreSQL

    C->>A: Login credentials
    A->>S: Authenticate user
    S->>D: Retrieve user
    D-->>S: User record
    S->>S: Verify Argon2id password hash
    S-->>A: Authenticated user
    A->>A: Generate secure session token
    A->>D: Store hashed session token
    A-->>C: HTTP-only session cookie
```

### Security Implementation

- Passwords are hashed using Argon2id.
- Plaintext passwords are not stored in the database.
- Session tokens are generated using cryptographically secure randomness.
- Session tokens are hashed before database storage.
- Authentication cookies are HTTP-only.
- Sessions support expiration and revocation.
- Logout invalidates the corresponding server-side session.
- Environment variables are used for sensitive configuration.

Additional production security measures are under development.

## Project Structure

```text
CreatorOS/
|
|-- backend/
|   |-- app/
|   |   |-- core/
|   |   |   |-- security.py
|   |   |   |-- dependencies.py
|   |   |
|   |   |-- models/
|   |   |   |-- user.py
|   |   |   |-- session.py
|   |   |
|   |   |-- schemas/
|   |   |   |-- user.py
|   |   |
|   |   |-- services/
|   |   |   |-- auth_service.py
|   |   |   |-- session_service.py
|   |   |
|   |   |-- routers/
|   |   |   |-- auth.py
|   |   |
|   |   |-- config.py
|   |   |-- database.py
|   |
|   |-- alembic/
|   |-- alembic.ini
|   |-- main.py
|   |-- requirements.txt
|   |-- Dockerfile
|   |-- .dockerignore
|
|-- src/
|   |-- App.tsx
|   |-- main.tsx
|   |-- index.css
|
|-- public/
|-- .figma/
|
|-- docs/
|   |-- ERROR_LOG.md
|   |-- ARCHITECTURE.md
|   |-- LEARNING_LOG.md
|   |-- API_DOCUMENTATION.md
|   |-- DEVELOPMENT_LOG.md
|
|-- compose.yaml
|-- .env.example
|-- .gitignore
|-- .gitattributes
|-- package.json
|-- pnpm-lock.yaml
|-- vite.config.ts
|-- README.md
```

The documentation directory is being populated as development progresses.

## Getting Started

### Prerequisites

Install the following tools:

- Git
- Node.js 22
- pnpm 10.34.3
- Docker Desktop with Docker Compose

### 1. Clone the Repository

```powershell
git clone https://github.com/stutikatiyar/CreatorOS.git
cd CreatorOS
```

### 2. Configure Environment Variables

Create a local environment file:

```powershell
Copy-Item .env.example .env
```

Configure the PostgreSQL credentials and development settings.

Ensure the following session settings are present:

```dotenv
SESSION_EXPIRY_DAYS=7
SESSION_COOKIE_NAME=creatoros_session
SESSION_COOKIE_SECURE=false
```

These settings are intended for local development. Centralized session configuration is currently being integrated.

Never commit the actual `.env` file.

### 3. Start Backend Infrastructure

```powershell
docker compose up -d --build
```

Verify running containers:

```powershell
docker compose ps
```

### 4. Apply Database Migrations

```powershell
docker compose exec backend python -m alembic upgrade head
```

### 5. Verify Database Connectivity

```powershell
Invoke-RestMethod -Uri "http://localhost:8000/api/health/db"
```

Expected response:

```json
{
  "status": "healthy",
  "database": "PostgreSQL",
  "connection": "successful"
}
```

### 6. Start the Frontend

Open a separate terminal:

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

### Application URLs

| Service | URL |
|---|---|
| Frontend | http://localhost:8443 |
| Backend | http://localhost:8000 |
| Swagger UI | http://localhost:8000/docs |
| ReDoc | http://localhost:8000/redoc |
| PostgreSQL | localhost:5433 |

Check the Vite terminal output for the actual frontend port.

The complete setup procedure has not yet been verified from a fresh clone.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | / | Application information |
| GET | /api/health | Backend health check |
| GET | /api/health/db | Database connectivity check |
| POST | /api/auth/register | Register a new user |
| POST | /api/auth/login | Authenticate a user |
| GET | /api/auth/me | Retrieve authenticated user |
| POST | /api/auth/logout | Revoke session and log out |

Interactive API documentation is available through Swagger UI.

## Database Design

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

A single user can have multiple sessions. Sessions are associated with users through foreign key relationships.

## Development Verification

The following checks have been completed:

- Frontend production build
- Docker container startup
- PostgreSQL connectivity
- Database migration execution
- User registration
- Duplicate email rejection
- Invalid input validation
- Password hashing and verification
- Successful and unsuccessful login
- Protected endpoint authentication
- Session token validation
- Logout and session revocation
- Rejection of revoked session tokens

These checks were performed during development. A comprehensive automated test suite is planned.

## Engineering Documentation

Detailed engineering documentation is maintained separately.

| Document | Description |
|---|---|
| [Architecture](docs/ARCHITECTURE.md) | System design and architectural decisions |
| [Error Log](docs/ERROR_LOG.md) | Development errors, debugging and resolutions |
| [Learning Log](docs/LEARNING_LOG.md) | Technical concepts and engineering knowledge |
| [API Documentation](docs/API_DOCUMENTATION.md) | API contracts and authentication behaviour |
| [Development Log](docs/DEVELOPMENT_LOG.md) | Implementation milestones and progress |

## Development Roadmap

### Phase 1: Engineering Foundation

- [x] Frontend initialization
- [x] Backend initialization
- [x] Docker infrastructure
- [x] PostgreSQL integration
- [x] Database migrations
- [x] Authentication services
- [x] Session management
- [x] Protected API endpoints
- [x] GitHub repository setup

### Phase 2: Authentication Integration

- [ ] Centralized session configuration
- [ ] CORS configuration
- [ ] CSRF protection
- [ ] Frontend authentication integration
- [ ] Persistent authentication state
- [ ] Email verification
- [ ] Password recovery
- [ ] Rate limiting

### Phase 3: Media Processing

- [ ] Media upload infrastructure
- [ ] Video-to-audio extraction
- [ ] Audio enhancement
- [ ] Speech-to-text transcription
- [ ] Automatic captions
- [ ] Background processing

### Phase 4: AI Content Intelligence

- [ ] Script generation
- [ ] Hook analysis
- [ ] Bio optimization
- [ ] SEO recommendations
- [ ] Reel analysis
- [ ] Personalized AI recommendations

### Phase 5: Creator Platform

- [ ] Social account integrations
- [ ] Content calendar
- [ ] Creator analytics
- [ ] Retrieval-Augmented Generation
- [ ] AI agents
- [ ] Production deployment
- [ ] Monitoring and observability

## Engineering Principles

CreatorOS is being developed with an emphasis on:

- Separation of concerns
- Modular architecture
- Secure authentication
- Reproducible development environments
- Database schema versioning
- Incremental feature development
- Meaningful Git commits
- Technical documentation
- Maintainability and scalability

## Stopping the Application

```powershell
docker compose down
```

PostgreSQL data is retained through Docker volumes.

Avoid removing database volumes unless permanent deletion of local data is intended.

## Acknowledgements

The initial frontend interface was scaffolded using Figma Make.

The backend and application infrastructure are being developed incrementally as a hands-on software engineering and AI/ML project.

## License

A license has not yet been selected.

---

CreatorOS — Building an intelligent workspace for modern content creators.
